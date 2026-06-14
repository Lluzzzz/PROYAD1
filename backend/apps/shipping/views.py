from uuid import uuid4
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.dashboard.models import Audit, Notification
from apps.users.permissions import IsAdminOrLogisticaOrAlmacen
from .models import Shipping, ShippingStatusHistory, ShippingIncident
from .serializers import ShippingSerializer, ShippingIncidentSerializer

class ShippingViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingSerializer
    permission_classes = [IsAdminOrLogisticaOrAlmacen]

    def get_queryset(self):
        user = self.request.user

        base_queryset = Shipping.objects.select_related(
            "pedido",
            "pedido__usuario"
        ).prefetch_related(
            "historial",
            "incidencias"
        ).order_by("-id")

        if user.rol in ["ADMIN", "LOGISTICA", "ALMACEN"]:
            return base_queryset

        return base_queryset.filter(pedido__usuario=user)

    def perform_create(self, serializer):
        envio = serializer.save(
            tracking=f"TRK-{uuid4().hex[:10].upper()}",
            estado="GUIA_GENERADA"
        )

        ShippingStatusHistory.objects.create(
            envio=envio,
            estado_anterior=None,
            estado_nuevo="GUIA_GENERADA",
            ubicacion=envio.ubicacion_actual,
            observacion="Guia logistica generada",
            usuario=self.request.user
        )

        Audit.objects.create(
            usuario=self.request.user,
            tabla="shipping_shipping",
            accion="CREATE",
            descripcion=f"Envio {envio.tracking} creado para pedido {envio.pedido_id}"
        )

        Notification.objects.create(
            usuario=envio.pedido.usuario,
            tipo="ENVIO",
            titulo="Envio creado",
            mensaje=f"Se genero el tracking {envio.tracking} para tu pedido {envio.pedido_id}"
        )

    @action(detail=True, methods=["post"], url_path="change-status")
    def change_status(self, request, pk=None):
        envio = self.get_object()
        nuevo_estado = request.data.get("estado")
        ubicacion = request.data.get("ubicacion", "")
        observacion = request.data.get("observacion", "")

        estados_validos = [item[0] for item in Shipping.ESTADO_CHOICES]

        if nuevo_estado not in estados_validos:
            return Response({"detail": "Estado logistico no valido"}, status=status.HTTP_400_BAD_REQUEST)

        estado_anterior = envio.estado
        envio.estado = nuevo_estado

        if ubicacion:
            envio.ubicacion_actual = ubicacion

        if observacion:
            envio.observacion = observacion

        envio.save()

        ShippingStatusHistory.objects.create(
            envio=envio,
            estado_anterior=estado_anterior,
            estado_nuevo=nuevo_estado,
            ubicacion=ubicacion or envio.ubicacion_actual,
            observacion=observacion,
            usuario=request.user
        )

        if nuevo_estado == "ENTREGADO":
            envio.pedido.estado = "ENTREGADO"
            envio.pedido.save()

        if nuevo_estado == "DEVUELTO":
            envio.pedido.estado = "CANCELADO"
            envio.pedido.save()

        Notification.objects.create(
            usuario=envio.pedido.usuario,
            tipo="ENVIO",
            titulo="Estado de envio actualizado",
            mensaje=f"Tu envio {envio.tracking} cambio de {estado_anterior} a {nuevo_estado}"
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="shipping_shipping",
            accion="CAMBIO_ESTADO",
            descripcion=f"Envio {envio.tracking}: {estado_anterior} a {nuevo_estado}"
        )

        return Response(ShippingSerializer(envio).data)

    @action(detail=True, methods=["post"], url_path="add-incident")
    def add_incident(self, request, pk=None):
        envio = self.get_object()

        serializer = ShippingIncidentSerializer(data={
            "envio": envio.id,
            "tipo": request.data.get("tipo"),
            "descripcion": request.data.get("descripcion"),
            "resuelta": False
        })

        if serializer.is_valid():
            incidencia = serializer.save(usuario=request.user)

            envio.estado = "RETENIDO"
            envio.observacion = incidencia.descripcion
            envio.save()

            ShippingStatusHistory.objects.create(
                envio=envio,
                estado_anterior="EN_TRANSITO",
                estado_nuevo="RETENIDO",
                ubicacion=envio.ubicacion_actual,
                observacion=incidencia.descripcion,
                usuario=request.user
            )

            Notification.objects.create(
                usuario=envio.pedido.usuario,
                tipo="ENVIO",
                titulo="Incidencia logistica",
                mensaje=f"El envio {envio.tracking} presenta una incidencia: {incidencia.tipo}"
            )

            return Response(ShippingSerializer(envio).data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ShippingIncidentViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingIncidentSerializer
    permission_classes = [IsAdminOrLogisticaOrAlmacen]

    def get_queryset(self):
        return ShippingIncident.objects.select_related(
            "envio",
            "usuario"
        ).order_by("-id")

    @action(detail=True, methods=["post"], url_path="resolve")
    def resolve(self, request, pk=None):
        incidencia = self.get_object()
        incidencia.resuelta = True
        incidencia.fecha_resolucion = timezone.now()
        incidencia.save()

        return Response(ShippingIncidentSerializer(incidencia).data)