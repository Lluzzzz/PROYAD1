from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.dashboard.models import Audit, Notification
from apps.users.permissions import IsAdmin
from .models import ReturnRequest, Refund
from .serializers import ReturnRequestSerializer, RefundSerializer

class ReturnRequestViewSet(viewsets.ModelViewSet):
    serializer_class = ReturnRequestSerializer

    def get_queryset(self):
        user = self.request.user

        base_queryset = ReturnRequest.objects.select_related(
            "cliente",
            "pedido",
            "detalle",
            "detalle__producto"
        ).order_by("-id")

        if user.rol == "ADMIN":
            return base_queryset

        return base_queryset.filter(cliente=user)

    def perform_create(self, serializer):
        detalle = serializer.validated_data["detalle"]
        cantidad = serializer.validated_data["cantidad"]
        monto_estimado = detalle.precio_unitario * cantidad

        devolucion = serializer.save(
            cliente=self.request.user,
            monto_estimado=monto_estimado,
            estado="SOLICITADA"
        )

        Notification.objects.create(
            usuario=devolucion.cliente,
            tipo="SISTEMA",
            titulo="Devolucion solicitada",
            mensaje=f"La devolucion {devolucion.id} fue registrada"
        )

        Audit.objects.create(
            usuario=self.request.user,
            tabla="returns_returnrequest",
            accion="CREATE",
            descripcion=f"Solicitud de devolucion {devolucion.id}"
        )

    @action(detail=True, methods=["post"], url_path="review")
    def review(self, request, pk=None):
        devolucion = self.get_object()

        if devolucion.estado not in ["SOLICITADA"]:
            return Response({"detail": "La devolucion no puede pasar a revision"}, status=status.HTTP_400_BAD_REQUEST)

        devolucion.estado = "EN_REVISION"
        devolucion.observacion_admin = request.data.get("observacion", "")
        devolucion.save()

        Audit.objects.create(
            usuario=request.user,
            tabla="returns_returnrequest",
            accion="REVIEW",
            descripcion=f"Devolucion {devolucion.id} en revision"
        )

        return Response(ReturnRequestSerializer(devolucion).data)

    @action(detail=True, methods=["post"], url_path="approve")
    def approve(self, request, pk=None):
        devolucion = self.get_object()

        if devolucion.estado not in ["SOLICITADA", "EN_REVISION"]:
            return Response({"detail": "La devolucion no puede aprobarse"}, status=status.HTTP_400_BAD_REQUEST)

        devolucion.estado = "APROBADA"
        devolucion.observacion_admin = request.data.get("observacion", "")
        devolucion.save()

        Notification.objects.create(
            usuario=devolucion.cliente,
            tipo="SISTEMA",
            titulo="Devolucion aprobada",
            mensaje=f"La devolucion {devolucion.id} fue aprobada"
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="returns_returnrequest",
            accion="APPROVE",
            descripcion=f"Devolucion {devolucion.id} aprobada"
        )

        return Response(ReturnRequestSerializer(devolucion).data)

    @action(detail=True, methods=["post"], url_path="reject")
    def reject(self, request, pk=None):
        devolucion = self.get_object()

        if devolucion.estado in ["REEMBOLSADA", "CERRADA"]:
            return Response({"detail": "La devolucion ya esta cerrada"}, status=status.HTTP_400_BAD_REQUEST)

        devolucion.estado = "RECHAZADA"
        devolucion.observacion_admin = request.data.get("observacion", "")
        devolucion.save()

        Notification.objects.create(
            usuario=devolucion.cliente,
            tipo="SISTEMA",
            titulo="Devolucion rechazada",
            mensaje=f"La devolucion {devolucion.id} fue rechazada"
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="returns_returnrequest",
            accion="REJECT",
            descripcion=f"Devolucion {devolucion.id} rechazada"
        )

        return Response(ReturnRequestSerializer(devolucion).data)

    @action(detail=True, methods=["post"], url_path="receive-product")
    def receive_product(self, request, pk=None):
        devolucion = self.get_object()

        if devolucion.estado != "APROBADA":
            return Response({"detail": "La devolucion debe estar aprobada"}, status=status.HTTP_400_BAD_REQUEST)

        producto = devolucion.detalle.producto
        producto.stock += devolucion.cantidad
        producto.save()

        devolucion.estado = "PRODUCTO_RECIBIDO"
        devolucion.save()

        Audit.objects.create(
            usuario=request.user,
            tabla="returns_returnrequest",
            accion="RECEIVE_PRODUCT",
            descripcion=f"Producto recibido en devolucion {devolucion.id}"
        )

        return Response(ReturnRequestSerializer(devolucion).data)

    @action(detail=True, methods=["post"], url_path="create-refund")
    def create_refund(self, request, pk=None):
        devolucion = self.get_object()

        if devolucion.estado not in ["APROBADA", "PRODUCTO_RECIBIDO"]:
            return Response({"detail": "La devolucion no esta lista para reembolso"}, status=status.HTTP_400_BAD_REQUEST)

        refund, created = Refund.objects.get_or_create(
            devolucion=devolucion,
            defaults={
                "pedido": devolucion.pedido,
                "monto": devolucion.monto_estimado,
                "metodo": request.data.get("metodo", "Metodo original"),
                "motivo": request.data.get("motivo", devolucion.motivo),
                "estado": "PENDIENTE",
            }
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="returns_refund",
            accion="CREATE",
            descripcion=f"Reembolso {refund.id} creado para devolucion {devolucion.id}"
        )

        return Response(RefundSerializer(refund).data)

    @action(detail=True, methods=["post"], url_path="close")
    def close(self, request, pk=None):
        devolucion = self.get_object()

        if devolucion.estado not in ["REEMBOLSADA", "RECHAZADA"]:
            return Response({"detail": "Solo se puede cerrar una devolucion reembolsada o rechazada"}, status=status.HTTP_400_BAD_REQUEST)

        devolucion.estado = "CERRADA"
        devolucion.save()

        return Response(ReturnRequestSerializer(devolucion).data)

class RefundViewSet(viewsets.ModelViewSet):
    serializer_class = RefundSerializer
    permission_classes = [IsAdmin]

    def get_queryset(self):
        return Refund.objects.select_related(
            "devolucion",
            "devolucion__cliente",
            "devolucion__detalle",
            "devolucion__detalle__producto",
            "pedido"
        ).order_by("-id")

    @action(detail=True, methods=["post"], url_path="approve")
    def approve(self, request, pk=None):
        refund = self.get_object()

        if refund.estado != "PENDIENTE":
            return Response({"detail": "El reembolso debe estar pendiente"}, status=status.HTTP_400_BAD_REQUEST)

        refund.estado = "APROBADO"
        refund.save()

        return Response(RefundSerializer(refund).data)

    @action(detail=True, methods=["post"], url_path="reject")
    def reject(self, request, pk=None):
        refund = self.get_object()

        if refund.estado == "PROCESADO":
            return Response({"detail": "El reembolso ya fue procesado"}, status=status.HTTP_400_BAD_REQUEST)

        refund.estado = "RECHAZADO"
        refund.save()

        return Response(RefundSerializer(refund).data)

    @action(detail=True, methods=["post"], url_path="process")
    def process(self, request, pk=None):
        refund = self.get_object()

        if refund.estado not in ["PENDIENTE", "APROBADO"]:
            return Response({"detail": "El reembolso no puede procesarse"}, status=status.HTTP_400_BAD_REQUEST)

        refund.estado = "PROCESADO"
        refund.save()

        refund.devolucion.estado = "REEMBOLSADA"
        refund.devolucion.save()

        Notification.objects.create(
            usuario=refund.devolucion.cliente,
            tipo="PAGO",
            titulo="Reembolso procesado",
            mensaje=f"El reembolso de la devolucion {refund.devolucion.id} fue procesado"
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="returns_refund",
            accion="PROCESS",
            descripcion=f"Reembolso {refund.id} procesado"
        )

        return Response(RefundSerializer(refund).data)