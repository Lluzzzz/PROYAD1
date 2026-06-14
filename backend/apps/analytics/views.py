from django.db.models import Count, Sum, F, Max
from django.db.models.functions import TruncMonth
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.users.permissions import IsAdmin
from apps.users.models import User
from apps.orders.models import Order, OrderDetail
from apps.payments.models import Payment
from apps.shipping.models import Shipping, ShippingIncident
from apps.billing.models import Invoice
from apps.catalog.models import Product
from apps.returns.models import ReturnRequest, Refund

VALID_ORDER_STATES = ["PAGADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO"]

class AnalyticsSummaryView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = {
            "total_clientes": User.objects.filter(rol="CLIENTE").count(),
            "total_usuarios": User.objects.count(),
            "total_productos": Product.objects.count(),
            "total_pedidos": Order.objects.count(),
            "total_ventas": Order.objects.filter(estado__in=VALID_ORDER_STATES).aggregate(total=Sum("total"))["total"] or 0,
            "total_pagos": Payment.objects.count(),
            "pagos_aprobados": Payment.objects.filter(estado="APROBADO").count(),
            "pagos_pendientes": Payment.objects.filter(estado="PENDIENTE").count(),
            "pagos_rechazados": Payment.objects.filter(estado="RECHAZADO").count(),
            "total_envios": Shipping.objects.count(),
            "envios_entregados": Shipping.objects.filter(estado="ENTREGADO").count(),
            "envios_retenidos": Shipping.objects.filter(estado="RETENIDO").count(),
            "envios_devueltos": Shipping.objects.filter(estado="DEVUELTO").count(),
            "total_facturas": Invoice.objects.count(),
            "total_devoluciones": ReturnRequest.objects.count(),
            "devoluciones_aprobadas": ReturnRequest.objects.filter(estado="APROBADA").count(),
            "devoluciones_rechazadas": ReturnRequest.objects.filter(estado="RECHAZADA").count(),
            "total_reembolsos": Refund.objects.count(),
            "monto_reembolsado": Refund.objects.filter(estado="PROCESADO").aggregate(total=Sum("monto"))["total"] or 0,
            "productos_stock_bajo": Product.objects.filter(stock__lte=F("stock_minimo")).count(),
        }
        return Response(data)

class LoyalCustomersView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = User.objects.filter(rol="CLIENTE").annotate(
            cantidad_pedidos=Count("pedidos"),
            total_gastado=Sum("pedidos__total"),
            ultima_compra=Max("pedidos__fecha_creacion")
        ).values(
            "id",
            "nombre",
            "correo",
            "cantidad_pedidos",
            "total_gastado",
            "ultima_compra",
            "estado"
        ).order_by("-total_gastado", "-cantidad_pedidos")[:20]

        return Response(list(data))

class BestSellingProductsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = OrderDetail.objects.values(
            "producto",
            "producto__sku",
            "producto__nombre"
        ).annotate(
            cantidad_vendida=Sum("cantidad"),
            total_vendido=Sum("subtotal")
        ).order_by("-cantidad_vendida")[:20]

        return Response(list(data))

class MostReturnedProductsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = ReturnRequest.objects.values(
            "detalle__producto",
            "detalle__producto__sku",
            "detalle__producto__nombre"
        ).annotate(
            cantidad_devuelta=Sum("cantidad"),
            total_estimado=Sum("monto_estimado")
        ).order_by("-cantidad_devuelta")[:20]

        return Response(list(data))

class SalesByMonthView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = Order.objects.filter(
            estado__in=VALID_ORDER_STATES
        ).annotate(
            mes=TruncMonth("fecha_creacion")
        ).values("mes").annotate(
            cantidad=Count("id"),
            total=Sum("total")
        ).order_by("mes")

        return Response(list(data))

class OrdersByStatusView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = Order.objects.values("estado").annotate(
            cantidad=Count("id"),
            total=Sum("total")
        ).order_by("estado")

        return Response(list(data))

class PaymentsByStatusView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = Payment.objects.values("estado").annotate(
            cantidad=Count("id"),
            total=Sum("monto")
        ).order_by("estado")

        return Response(list(data))

class ShippingsByStatusView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = Shipping.objects.values("estado").annotate(
            cantidad=Count("id")
        ).order_by("estado")

        return Response(list(data))

class ReturnsByStatusView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = ReturnRequest.objects.values("estado").annotate(
            cantidad=Count("id"),
            total_estimado=Sum("monto_estimado")
        ).order_by("estado")

        return Response(list(data))

class RefundsByStatusView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = Refund.objects.values("estado").annotate(
            cantidad=Count("id"),
            total=Sum("monto")
        ).order_by("estado")

        return Response(list(data))

class ShippingIncidentsByTypeView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = ShippingIncident.objects.values("tipo", "resuelta").annotate(
            cantidad=Count("id")
        ).order_by("tipo")

        return Response(list(data))

class LowStockProductsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        data = Product.objects.filter(stock__lte=F("stock_minimo")).values(
            "id",
            "sku",
            "nombre",
            "stock",
            "stock_minimo"
        ).order_by("stock")

        return Response(list(data))