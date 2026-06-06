from decimal import Decimal
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.catalog.models import Currency, ShippingRule, TaxRule
from apps.dashboard.models import Audit, Notification
from .models import Address, Cart, CartItem, Order, OrderDetail, OrderStatusHistory
from .serializers import AddressSerializer, CartSerializer, CartItemSerializer, OrderSerializer, CheckoutSerializer
from apps.users.permissions import IsAdmin, IsAdminOrLogisticaOrAlmacen, IsAdminOrAlmacen

class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer

    def get_queryset(self):
        user = self.request.user

        if user.rol == "ADMIN":
            return Address.objects.select_related("usuario").all().order_by("-id")

        return Address.objects.filter(usuario=user).order_by("-id")

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

class CartViewSet(viewsets.GenericViewSet):
    serializer_class = CartSerializer

    def get_cart(self):
        cart, created = Cart.objects.get_or_create(usuario=self.request.user)

        if created and not cart.moneda:
            moneda = Currency.objects.filter(codigo="BOB", estado=True).first()
            if moneda:
                cart.moneda = moneda
                cart.save()

        return cart

    @action(detail=False, methods=["get"], url_path="my-cart")
    def my_cart(self, request):
        cart = self.get_cart()
        serializer = CartSerializer(cart)
        return Response(serializer.data)

    @action(detail=False, methods=["post"], url_path="set-currency")
    def set_currency(self, request):
        cart = self.get_cart()
        moneda_id = request.data.get("moneda")

        try:
            moneda = Currency.objects.get(id=moneda_id, estado=True)
        except Currency.DoesNotExist:
            return Response({"detail": "Moneda no valida"}, status=status.HTTP_400_BAD_REQUEST)

        cart.moneda = moneda
        cart.save()
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=["post"], url_path="add-item")
    def add_item(self, request):
        cart = self.get_cart()
        serializer = CartItemSerializer(data=request.data)

        if serializer.is_valid():
            producto = serializer.validated_data["producto"]
            cantidad = serializer.validated_data["cantidad"]

            item, created = CartItem.objects.get_or_create(
                carrito=cart,
                producto=producto,
                defaults={"cantidad": cantidad}
            )

            if not created:
                item.cantidad += cantidad

                if producto.stock < item.cantidad:
                    return Response({"detail": "Stock insuficiente"}, status=status.HTTP_400_BAD_REQUEST)

                item.save()

            return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=["post"], url_path="update-item")
    def update_item(self, request):
        cart = self.get_cart()
        item_id = request.data.get("item")
        cantidad = request.data.get("cantidad")

        try:
            item = CartItem.objects.get(id=item_id, carrito=cart)
        except CartItem.DoesNotExist:
            return Response({"detail": "Item no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = CartItemSerializer(item, data={"producto": item.producto.id, "cantidad": cantidad})

        if serializer.is_valid():
            serializer.save()
            return Response(CartSerializer(cart).data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=["post"], url_path="remove-item")
    def remove_item(self, request):
        cart = self.get_cart()
        item_id = request.data.get("item")
        CartItem.objects.filter(id=item_id, carrito=cart).delete()
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=["post"], url_path="clear")
    def clear(self, request):
        cart = self.get_cart()
        cart.items.all().delete()
        return Response(CartSerializer(cart).data)

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user

        base_queryset = Order.objects.select_related(
            "usuario",
            "moneda",
            "direccion",
            "regla_envio"
        ).prefetch_related(
            "detalles",
            "historial"
        ).order_by("-id")

        if user.rol == "ADMIN":
            return base_queryset

        if user.rol == "LOGISTICA":
            return base_queryset.filter(estado__in=["PAGADO", "EN_PREPARACION", "DESPACHADO"])

        if user.rol == "ALMACEN":
            return base_queryset.filter(estado__in=["PAGADO", "EN_PREPARACION"])

        return base_queryset.filter(usuario=user)

    def get_permissions(self):
        if self.action == "destroy":
            return [IsAdmin()]

        if self.action in ["update", "partial_update"]:
            return [IsAdminOrLogisticaOrAlmacen()]

        if self.action in ["prepare_order", "complete_preparation"]:
            return [IsAdminOrAlmacen()]

        return super().get_permissions()

    def change_status(self, order, new_status, user, description):
        old_status = order.estado
        order.estado = new_status
        order.save()

        OrderStatusHistory.objects.create(
            pedido=order,
            estado_anterior=old_status,
            estado_nuevo=new_status,
            usuario=user,
            descripcion=description
        )

        Audit.objects.create(
            usuario=user,
            tabla="orders_order",
            accion="CAMBIO_ESTADO",
            descripcion=f"Pedido {order.id}: {old_status} a {new_status}"
        )

        Notification.objects.create(
            usuario=order.usuario,
            tipo="PEDIDO",
            titulo="Estado de pedido actualizado",
            mensaje=f"El pedido {order.id} cambio de {old_status} a {new_status}"
        )

    @action(detail=False, methods=["post"], url_path="checkout")
    def checkout(self, request):
        serializer = CheckoutSerializer(data=request.data, context={"request": request})

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = request.user
        cart = user.carrito
        direccion_id = serializer.validated_data["direccion"]
        moneda_id = serializer.validated_data["moneda"]
        regla_envio_id = serializer.validated_data.get("regla_envio")

        try:
            direccion = Address.objects.get(id=direccion_id, usuario=user, estado=True)
        except Address.DoesNotExist:
            return Response({"detail": "Direccion no valida"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            moneda = Currency.objects.get(id=moneda_id, estado=True)
        except Currency.DoesNotExist:
            return Response({"detail": "Moneda no valida"}, status=status.HTTP_400_BAD_REQUEST)

        regla_envio = None

        if regla_envio_id:
            try:
                regla_envio = ShippingRule.objects.get(id=regla_envio_id, estado=True)
            except ShippingRule.DoesNotExist:
                return Response({"detail": "Regla de envio no valida"}, status=status.HTTP_400_BAD_REQUEST)

        subtotal = Decimal("0.00")
        peso_total = Decimal("0.00")

        for item in cart.items.select_related("producto"):
            precio_unitario = item.producto.precio_base * moneda.tipo_cambio
            subtotal += precio_unitario * item.cantidad
            peso_total += item.producto.peso * item.cantidad

        costo_envio = Decimal("0.00")

        if regla_envio:
            costo_envio = regla_envio.costo_base + (regla_envio.costo_por_kg * peso_total)

        tax_rule = TaxRule.objects.filter(pais__nombre__iexact=direccion.pais, estado=True).first()
        porcentaje = tax_rule.porcentaje if tax_rule else Decimal("0.00")
        impuesto = subtotal * porcentaje / Decimal("100.00")
        total = subtotal + costo_envio + impuesto

        order = Order.objects.create(
            usuario=user,
            direccion=direccion,
            moneda=moneda,
            regla_envio=regla_envio,
            subtotal=subtotal,
            costo_envio=costo_envio,
            impuesto=impuesto,
            total=total,
            estado="PENDIENTE"
        )

        for item in cart.items.select_related("producto"):
            precio_unitario = item.producto.precio_base * moneda.tipo_cambio

            OrderDetail.objects.create(
                pedido=order,
                producto=item.producto,
                cantidad=item.cantidad,
                precio_unitario=precio_unitario,
                subtotal=precio_unitario * item.cantidad
            )

        OrderStatusHistory.objects.create(
            pedido=order,
            estado_anterior=None,
            estado_nuevo="PENDIENTE",
            usuario=user,
            descripcion="Pedido creado desde checkout"
        )

        Notification.objects.create(
            usuario=user,
            tipo="PEDIDO",
            titulo="Pedido creado",
            mensaje=f"El pedido {order.id} fue creado correctamente"
        )

        Audit.objects.create(
            usuario=user,
            tabla="orders_order",
            accion="CREATE",
            descripcion=f"Pedido {order.id} creado desde checkout"
        )

        cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], url_path="prepare")
    def prepare_order(self, request, pk=None):
        order = self.get_object()

        if order.estado != "PAGADO":
            return Response({"detail": "Solo se puede preparar un pedido pagado"}, status=status.HTTP_400_BAD_REQUEST)

        self.change_status(order, "EN_PREPARACION", request.user, "Pedido marcado como en preparacion")
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"], url_path="complete-preparation")
    def complete_preparation(self, request, pk=None):
        order = self.get_object()

        if order.estado != "EN_PREPARACION":
            return Response({"detail": "El pedido debe estar en preparacion"}, status=status.HTTP_400_BAD_REQUEST)

        self.change_status(order, "DESPACHADO", request.user, "Pedido preparado para despacho")
        return Response(OrderSerializer(order).data)

    def destroy(self, request, *args, **kwargs):
        order = self.get_object()

        if order.estado == "ENTREGADO":
            return Response({"detail": "Un pedido entregado no puede eliminarse"}, status=status.HTTP_400_BAD_REQUEST)

        return super().destroy(request, *args, **kwargs)