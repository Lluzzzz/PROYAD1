from uuid import uuid4
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Payment
from .serializers import PaymentSerializer
from apps.orders.models import OrderStatusHistory
from apps.dashboard.models import Audit, Notification
from apps.users.permissions import IsAdmin

class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol == "ADMIN":
            return Payment.objects.select_related("pedido").all().order_by("-id")
        return Payment.objects.select_related("pedido").filter(pedido__usuario=user).order_by("-id")

    def perform_create(self, serializer):
        serializer.save(token_transaccion=f"TX-{uuid4().hex[:12].upper()}")

    def get_permissions(self):
        if self.action in ["update", "partial_update", "destroy", "approve", "reject", "review"]:
            return [IsAdmin()]
        return super().get_permissions()

    def change_payment_status(self, payment, new_status, user, description):
        payment.estado = new_status
        payment.save()

        order = payment.pedido

        if new_status == "APROBADO":
            for detail in order.detalles.select_related("producto"):
                product = detail.producto

                if product.stock < detail.cantidad:
                    return Response(
                        {"detail": f"Stock insuficiente para {product.nombre}"},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            for detail in order.detalles.select_related("producto"):
                product = detail.producto
                product.stock -= detail.cantidad
                product.save()

            old_status = order.estado
            order.estado = "PAGADO"
            order.save()

            OrderStatusHistory.objects.create(
                pedido=order,
                estado_anterior=old_status,
                estado_nuevo="PAGADO",
                usuario=user,
                descripcion="Pago aprobado por pasarela simulada"
            )

            Notification.objects.create(
                usuario=order.usuario,
                tipo="PAGO",
                titulo="Pago aprobado",
                mensaje=f"El pago del pedido {order.id} fue aprobado"
            )

        if new_status in ["RECHAZADO", "VENCIDO"]:
            old_status = order.estado
            order.estado = "CANCELADO"
            order.save()

            OrderStatusHistory.objects.create(
                pedido=order,
                estado_anterior=old_status,
                estado_nuevo="CANCELADO",
                usuario=user,
                descripcion="Pago rechazado o vencido"
            )

            Notification.objects.create(
                usuario=order.usuario,
                tipo="PAGO",
                titulo="Pago no aprobado",
                mensaje=f"El pago del pedido {order.id} fue marcado como {new_status}"
            )

        Audit.objects.create(
            usuario=user,
            tabla="payments_payment",
            accion="CAMBIO_ESTADO",
            descripcion=f"Pago {payment.id} marcado como {new_status}"
        )

        return Response(PaymentSerializer(payment).data)

    @action(detail=True, methods=["post"], url_path="approve")
    def approve(self, request, pk=None):
        payment = self.get_object()
        return self.change_payment_status(payment, "APROBADO", request.user, "Pago aprobado")

    @action(detail=True, methods=["post"], url_path="reject")
    def reject(self, request, pk=None):
        payment = self.get_object()
        return self.change_payment_status(payment, "RECHAZADO", request.user, "Pago rechazado")

    @action(detail=True, methods=["post"], url_path="review")
    def review(self, request, pk=None):
        payment = self.get_object()
        return self.change_payment_status(payment, "EN_REVISION", request.user, "Pago en revision")