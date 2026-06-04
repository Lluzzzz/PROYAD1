from rest_framework import viewsets
from .models import Shipping
from .serializers import ShippingSerializer
from apps.users.permissions import IsAdmin, IsAdminOrLogistica

class ShippingViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol in ["ADMIN", "LOGISTICA"]:
            return Shipping.objects.select_related("pedido").all().order_by("-id")
        return Shipping.objects.select_related("pedido").filter(pedido__usuario=user).order_by("-id")

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update"]:
            return [IsAdminOrLogistica()]
        if self.action == "destroy":
            return [IsAdmin()]
        return super().get_permissions()