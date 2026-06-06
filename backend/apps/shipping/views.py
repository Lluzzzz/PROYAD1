from uuid import uuid4
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Shipping
from .serializers import ShippingSerializer
from apps.orders.models import OrderStatusHistory
from apps.dashboard.models import Audit, Notification
from apps.users.permissions import IsAdmin, IsAdminOrLogistica

class ShippingViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol in ["ADMIN", "LOGISTICA"]:
            return Shipping.objects.select_related("pedido").all().order_by("-id")
        return Shipping.objects.select_related("pedido").filter(pedido__usuario=user).order_by("-id")

    def perform_create(self, serializer):
        serializer.save(tracking=f"TRK-{uuid4().hex[:12].upper()}")

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "change_status"]:
            return [IsAdminOrLogistica()]
        if self.action == "destroy":
            return [IsAdmin()]
        return super().get_permissions()

    def update_order_status(self, shipping, new_status):
        order = shipping.pedido

        if new_status == "DESPACHADO":
            old_status = order.estado
            order.estado = "DESPACHADO"
            order.save()

            OrderStatusHistory.objects.create(
                pedido=order,
                estado_anterior=old_status,
                estado_nuevo="DESPACHADO",
                usuario=self.request.user,
                descripcion="Pedido despachado por logistica"
            )

        if new_status == "ENTREGADO":
            old_status = order.estado
            order.estado = "ENTREGADO"
            order.save()

            OrderStatusHistory.objects.create(
                pedido=order,
                estado_anterior=old_status,
                estado_nuevo="ENTREGADO",
                usuario=self.request.user,
                descripcion="Pedido entregado"
            )

    @action(detail=True, methods=["post"], url_path="change-status")
    def change_status(self, request, pk=None):
        shipping = self.get_object()
        new_status = request.data.get("estado")

        valid_status = [item[0] for item in Shipping.ESTADO_CHOICES]

        if new_status not in valid_status:
            return Response({"detail": "Estado de envio no valido"}, status=status.HTTP_400_BAD_REQUEST)

        old_status = shipping.estado
        shipping.estado = new_status
        shipping.save()

        self.update_order_status(shipping, new_status)

        Notification.objects.create(
            usuario=shipping.pedido.usuario,
            tipo="ENVIO",
            titulo="Estado de envio actualizado",
            mensaje=f"El envio del pedido {shipping.pedido.id} cambio de {old_status} a {new_status}"
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="shipping_shipping",
            accion="CAMBIO_ESTADO",
            descripcion=f"Envio {shipping.id}: {old_status} a {new_status}"
        )

        return Response(ShippingSerializer(shipping).data)