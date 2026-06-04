from rest_framework.views import APIView
from rest_framework.response import Response
from apps.users.models import User
from apps.catalog.models import Product, Category, Currency, Language
from apps.orders.models import Order
from apps.payments.models import Payment
from apps.shipping.models import Shipping
from apps.billing.models import Invoice
from apps.users.permissions import IsAdmin

class DashboardStatsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = {
            "total_usuarios": User.objects.count(),
            "total_clientes": User.objects.filter(rol="CLIENTE").count(),
            "total_logistica": User.objects.filter(rol="LOGISTICA").count(),
            "total_categorias": Category.objects.count(),
            "total_productos": Product.objects.count(),
            "total_monedas": Currency.objects.count(),
            "total_idiomas": Language.objects.count(),
            "total_pedidos": Order.objects.count(),
            "pedidos_pendientes": Order.objects.filter(estado="PENDIENTE").count(),
            "pedidos_pagados": Order.objects.filter(estado="PAGADO").count(),
            "pedidos_entregados": Order.objects.filter(estado="ENTREGADO").count(),
            "total_pagos": Payment.objects.count(),
            "pagos_aprobados": Payment.objects.filter(estado="APROBADO").count(),
            "pagos_rechazados": Payment.objects.filter(estado="RECHAZADO").count(),
            "total_envios": Shipping.objects.count(),
            "envios_entregados": Shipping.objects.filter(estado="ENTREGADO").count(),
            "total_facturas": Invoice.objects.count(),
            "facturas_emitidas": Invoice.objects.filter(estado="EMITIDA").count(),
        }

        return Response(data)