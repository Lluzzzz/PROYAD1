from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

from apps.dashboard.models import Audit, Notification
from apps.catalog.models import Product, ShippingRule, TaxRule
from .models import Address, Cart, CartItem, Order, OrderDetail, OrderStatusHistory
from .serializers import (
    AddressSerializer,
    CartSerializer,
    CartItemSerializer,
    OrderSerializer,
    CheckoutSerializer,
)


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(usuario=self.request.user).order_by("-id")

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)


class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Cart.objects.filter(usuario=self.request.user).prefetch_related("items", "items__producto")

    def list(self, request):
        cart, created = Cart.objects.get_or_create(usuario=request.user)
        serializer = self.get_serializer(cart)
        return Response(serializer.data)

    def destroy(self, request, pk=None):
        cart, created = Cart.objects.get_or_create(usuario=request.user)
        cart.items.all().delete()
        return Response({"detail": "Carrito vaciado correctamente"})


class CartItemViewSet(viewsets.ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        cart, created = Cart.objects.get_or_create(usuario=self.request.user)
        return CartItem.objects.filter(carrito=cart).select_related("producto")

    def perform_create(self, serializer):
        cart, created = Cart.objects.get_or_create(usuario=self.request.user)
        producto = serializer.validated_data["producto"]
        cantidad = serializer.validated_data["cantidad"]

        item, created = CartItem.objects.get_or_create(
            carrito=cart,
            producto=producto,
            defaults={"cantidad": cantidad},
        )

        if not created:
            item.cantidad += cantidad
            item.save()

    def perform_update(self, serializer):
        serializer.save()

    def destroy(self, request, pk=None):
        item = self.get_object()
        item.delete()
        return Response({"detail": "Item eliminado correctamente"})

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = Order.objects.select_related(
            "usuario",
            "direccion",
            "moneda",
            "regla_envio",
        ).prefetch_related(
            "detalles",
            "historial",
        ).order_by("-id")

        if not user.is_authenticated:
            return Order.objects.none()

        if user.rol in ["ADMIN", "ALMACEN", "LOGISTICA"]:
            return queryset

        return queryset.filter(usuario=user)

    def change_order_status(self, request, pk, new_status, message):
        order = self.get_object()
        previous_status = order.estado

        order.estado = new_status
        order.save()

        OrderStatusHistory.objects.create(
            pedido=order,
            estado_anterior=previous_status,
            estado_nuevo=new_status,
            usuario=request.user,
            descripcion=message,
        )

        Notification.objects.create(
            usuario=order.usuario,
            tipo="PEDIDO",
            titulo="Estado de pedido actualizado",
            mensaje=f"El pedido {order.id} cambio de {previous_status} a {new_status}",
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="orders_order",
            accion="UPDATE",
            descripcion=f"Pedido {order.id} cambio de {previous_status} a {new_status}",
        )

        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"], url_path="prepare")
    def prepare(self, request, pk=None):
        return self.change_order_status(
            request,
            pk,
            "EN_PREPARACION",
            "Pedido enviado a preparacion"
        )

    @action(detail=True, methods=["post"], url_path="dispatch")
    def dispatch_order(self, request, pk=None):
        return self.change_order_status(
            request,
            pk,
            "DESPACHADO",
            "Pedido despachado"
        )

    @action(detail=True, methods=["post"], url_path="deliver")
    def deliver(self, request, pk=None):
        return self.change_order_status(
            request,
            pk,
            "ENTREGADO",
            "Pedido entregado"
        )

    @action(detail=True, methods=["post"], url_path="cancel")
    def cancel(self, request, pk=None):
        return self.change_order_status(
            request,
            pk,
            "CANCELADO",
            "Pedido cancelado"
        )

class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)

        user = request.user
        cart = user.carrito

        direccion_id = serializer.validated_data["direccion"]
        moneda_id = serializer.validated_data["moneda"]
        regla_envio_id = serializer.validated_data.get("regla_envio")

        direccion = Address.objects.get(id=direccion_id, usuario=user)
        regla_envio = None
        costo_envio = 0

        if regla_envio_id:
            regla_envio = ShippingRule.objects.get(id=regla_envio_id)
            costo_envio = regla_envio.costo_base

        subtotal = sum(item.subtotal for item in cart.items.all())

        impuesto = 0
        tax_rule = TaxRule.objects.filter(pais__nombre=direccion.pais, estado=True).first()

        if tax_rule:
            impuesto = subtotal * tax_rule.porcentaje / 100

        total = subtotal + costo_envio + impuesto

        order = Order.objects.create(
            usuario=user,
            direccion=direccion,
            moneda_id=moneda_id,
            regla_envio=regla_envio,
            subtotal=subtotal,
            costo_envio=costo_envio,
            impuesto=impuesto,
            total=total,
            estado="PENDIENTE",
        )

        for item in cart.items.select_related("producto"):
            OrderDetail.objects.create(
                pedido=order,
                producto=item.producto,
                cantidad=item.cantidad,
                precio_unitario=item.precio_unitario,
                subtotal=item.subtotal,
            )

            item.producto.stock -= item.cantidad
            item.producto.save()

        OrderStatusHistory.objects.create(
            pedido=order,
            estado_anterior=None,
            estado_nuevo="PENDIENTE",
            usuario=user,
            descripcion="Pedido creado desde checkout",
        )

        Notification.objects.create(
            usuario=user,
            tipo="PEDIDO",
            titulo="Pedido creado",
            mensaje=f"El pedido {order.id} fue creado correctamente",
        )

        Audit.objects.create(
            usuario=user,
            tabla="orders_order",
            accion="CREATE",
            descripcion=f"Pedido {order.id} creado desde checkout",
        )

        cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)