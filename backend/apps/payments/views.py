from rest_framework import viewsets
from .models import Payment
from .serializers import PaymentSerializer
from apps.users.permissions import IsAdmin

class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol == "ADMIN":
            return Payment.objects.select_related("pedido").all().order_by("-id")
        return Payment.objects.select_related("pedido").filter(pedido__usuario=user).order_by("-id")

    def get_permissions(self):
        if self.action in ["update", "partial_update", "destroy"]:
            return [IsAdmin()]
        return super().get_permissions()