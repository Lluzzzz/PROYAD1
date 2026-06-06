from rest_framework import serializers
from .models import Address, Cart, CartItem, Order, OrderDetail, OrderStatusHistory
from apps.catalog.models import Product, TaxRule

class AddressSerializer(serializers.ModelSerializer):
    pais_nombre = serializers.CharField(source="pais.nombre", read_only=True)

    class Meta:
        model = Address
        fields = [
            "id",
            "usuario",
            "pais",
            "ciudad",
            "direccion",
            "codigo_postal",
            "telefono",
            "estado",
        ]
        read_only_fields = ["usuario"]

    def validate(self, data):
        if not data.get("pais") and not self.instance:
            raise serializers.ValidationError("El pais es obligatorio")
        return data

    def validate_telefono(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("El telefono no es valido")
        return value

class CartItemSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source="producto.nombre", read_only=True)
    precio_unitario = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = [
            "id",
            "producto",
            "producto_nombre",
            "cantidad",
            "precio_unitario",
            "subtotal",
        ]

    def validate_cantidad(self, value):
        if value <= 0:
            raise serializers.ValidationError("La cantidad debe ser mayor a cero")
        return value

    def validate(self, data):
        producto = data.get("producto") or self.instance.producto
        cantidad = data.get("cantidad") or self.instance.cantidad

        if not producto.estado:
            raise serializers.ValidationError("El producto no esta disponible")

        if producto.stock < cantidad:
            raise serializers.ValidationError("Stock insuficiente")

        return data

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    moneda_codigo = serializers.CharField(source="moneda.codigo", read_only=True)

    class Meta:
        model = Cart
        fields = [
            "id",
            "usuario",
            "moneda",
            "moneda_codigo",
            "subtotal",
            "items",
            "fecha_creacion",
            "fecha_actualizacion",
        ]
        read_only_fields = ["usuario", "fecha_creacion", "fecha_actualizacion"]

class OrderDetailSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source="producto.nombre", read_only=True)

    class Meta:
        model = OrderDetail
        fields = [
            "id",
            "producto",
            "producto_nombre",
            "cantidad",
            "precio_unitario",
            "subtotal",
        ]
        read_only_fields = ["id", "precio_unitario", "subtotal"]

class OrderStatusHistorySerializer(serializers.ModelSerializer):
    usuario_correo = serializers.CharField(source="usuario.correo", read_only=True)

    class Meta:
        model = OrderStatusHistory
        fields = [
            "id",
            "pedido",
            "estado_anterior",
            "estado_nuevo",
            "usuario",
            "usuario_correo",
            "descripcion",
            "fecha",
        ]

class OrderSerializer(serializers.ModelSerializer):
    detalles = OrderDetailSerializer(many=True, read_only=True)
    historial = OrderStatusHistorySerializer(many=True, read_only=True)
    usuario_correo = serializers.CharField(source="usuario.correo", read_only=True)
    moneda_codigo = serializers.CharField(source="moneda.codigo", read_only=True)
    pais_destino = serializers.CharField(source="direccion.pais", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "usuario",
            "usuario_correo",
            "direccion",
            "pais_destino",
            "moneda",
            "moneda_codigo",
            "regla_envio",
            "subtotal",
            "costo_envio",
            "impuesto",
            "total",
            "estado",
            "fecha_creacion",
            "detalles",
            "historial",
        ]
        read_only_fields = [
            "id",
            "usuario",
            "subtotal",
            "costo_envio",
            "impuesto",
            "total",
            "estado",
            "fecha_creacion",
        ]

class CheckoutSerializer(serializers.Serializer):
    direccion = serializers.IntegerField()
    moneda = serializers.IntegerField()
    regla_envio = serializers.IntegerField(required=False, allow_null=True)

    def validate(self, data):
        request = self.context["request"]
        user = request.user

        try:
            cart = user.carrito
        except Cart.DoesNotExist:
            raise serializers.ValidationError("No existe carrito para este usuario")

        if cart.items.count() == 0:
            raise serializers.ValidationError("El carrito esta vacio")

        for item in cart.items.select_related("producto"):
            if item.producto.stock < item.cantidad:
                raise serializers.ValidationError(f"Stock insuficiente para {item.producto.nombre}")

        return data