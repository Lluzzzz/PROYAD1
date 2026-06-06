from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.users.models import User
from apps.catalog.models import Product, Category, Currency, Language, Country, TaxRule, ShippingRule
from apps.orders.models import Order, Cart
from apps.payments.models import Payment
from apps.shipping.models import Shipping
from apps.billing.models import Invoice
from apps.users.permissions import IsAdmin
from .models import Audit, Notification
from .serializers import AuditSerializer, NotificationSerializer

class DashboardStatsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = {
            "total_usuarios": User.objects.count(),
            "total_clientes": User.objects.filter(rol="CLIENTE").count(),
            "total_logistica": User.objects.filter(rol="LOGISTICA").count(),
            "total_almacen": User.objects.filter(rol="ALMACEN").count(),
            "total_paises": Country.objects.count(),
            "total_categorias": Category.objects.count(),
            "total_productos": Product.objects.count(),
            "productos_stock_bajo": Product.objects.filter(stock__lte=5).count(),
            "total_monedas": Currency.objects.count(),
            "total_idiomas": Language.objects.count(),
            "total_reglas_impuesto": TaxRule.objects.count(),
            "total_reglas_envio": ShippingRule.objects.count(),
            "total_carritos": Cart.objects.count(),
            "total_pedidos": Order.objects.count(),
            "pedidos_pendientes": Order.objects.filter(estado="PENDIENTE").count(),
            "pedidos_pagados": Order.objects.filter(estado="PAGADO").count(),
            "pedidos_en_preparacion": Order.objects.filter(estado="EN_PREPARACION").count(),
            "pedidos_despachados": Order.objects.filter(estado="DESPACHADO").count(),
            "pedidos_entregados": Order.objects.filter(estado="ENTREGADO").count(),
            "pedidos_cancelados": Order.objects.filter(estado="CANCELADO").count(),
            "total_pagos": Payment.objects.count(),
            "pagos_aprobados": Payment.objects.filter(estado="APROBADO").count(),
            "pagos_rechazados": Payment.objects.filter(estado="RECHAZADO").count(),
            "total_envios": Shipping.objects.count(),
            "envios_en_transito": Shipping.objects.filter(estado="EN_TRANSITO").count(),
            "envios_entregados": Shipping.objects.filter(estado="ENTREGADO").count(),
            "total_facturas": Invoice.objects.count(),
            "facturas_emitidas": Invoice.objects.filter(estado="EMITIDA").count(),
            "notificaciones_no_leidas": Notification.objects.filter(leido=False).count(),
            "total_auditorias": Audit.objects.count(),
        }

        return Response(data)

class AuditViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Audit.objects.select_related("usuario").all().order_by("-id")
    serializer_class = AuditSerializer
    permission_classes = [IsAdmin]

class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.rol == "ADMIN":
            return Notification.objects.select_related("usuario").all().order_by("-id")
        return Notification.objects.select_related("usuario").filter(usuario=user).order_by("-id")

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    @action(detail=True, methods=["post"], url_path="mark-read")
    def mark_read(self, request, pk=None):
        notification = self.get_object()
        notification.leido = True
        notification.save()
        return Response(NotificationSerializer(notification).data)

    @action(detail=False, methods=["post"], url_path="mark-all-read")
    def mark_all_read(self, request):
        queryset = self.get_queryset()
        queryset.update(leido=True)
        return Response({"detail": "Notificaciones marcadas como leidas"}, status=status.HTTP_200_OK)