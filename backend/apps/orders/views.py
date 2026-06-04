from rest_framework import viewsets
from .models import Address, Order
from .serializers import AddressSerializer, OrderSerializer
from apps.users.permissions import IsAdmin, IsAdminOrLogistica

class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol == "ADMIN":
            return Address.objects.all().order_by("-id")
        return Address.objects.filter(usuario=user).order_by("-id")

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol == "ADMIN":
            return Order.objects.prefetch_related("detalles").all().order_by("-id")
        if user.rol == "LOGISTICA":
            return Order.objects.prefetch_related("detalles").filter(
                estado__in=["PAGADO", "EN_PREPARACION", "DESPACHADO"]
            ).order_by("-id")
        return Order.objects.prefetch_related("detalles").filter(usuario=user).order_by("-id")

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    def get_permissions(self):
        if self.action == "destroy":
            return [IsAdmin()]
        if self.action in ["update", "partial_update"]:
            return [IsAdminOrLogistica()]
        return super().get_permissions()