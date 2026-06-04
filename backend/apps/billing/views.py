from rest_framework import viewsets
from .models import Invoice
from .serializers import InvoiceSerializer
from apps.users.permissions import IsAdmin

class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol == "ADMIN":
            return Invoice.objects.select_related("pedido").all().order_by("-id")
        return Invoice.objects.select_related("pedido").filter(pedido__usuario=user).order_by("-id")

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsAdmin()]
        return super().get_permissions()