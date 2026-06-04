from rest_framework import serializers
from .models import Address, Order, OrderDetail
from apps.catalog.models import Product

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = "__all__"
        read_only_fields = ["usuario"]

    def validate_telefono(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("El telefono no es valido")
        return value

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

    def validate_cantidad(self, value):
        if value <= 0:
            raise serializers.ValidationError("La cantidad debe ser mayor a cero")
        return value

class OrderSerializer(serializers.ModelSerializer):
    detalles = OrderDetailSerializer(many=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "usuario",
            "moneda",
            "subtotal",
            "costo_envio",
            "impuesto",
            "total",
            "estado",
            "fecha_creacion",
            "detalles",
        ]
        read_only_fields = [
            "id",
            "usuario",
            "subtotal",
            "impuesto",
            "total",
            "estado",
            "fecha_creacion",
        ]

    def validate_detalles(self, value):
        if len(value) == 0:
            raise serializers.ValidationError("El pedido debe tener al menos un producto")

        for item in value:
            producto = item["producto"]
            cantidad = item["cantidad"]

            if not producto.estado:
                raise serializers.ValidationError(f"El producto {producto.nombre} no esta disponible")

            if producto.stock < cantidad:
                raise serializers.ValidationError(f"Stock insuficiente para {producto.nombre}")

        return value

    def create(self, validated_data):
        detalles_data = validated_data.pop("detalles")
        usuario = self.context["request"].user

        subtotal = 0

        order = Order.objects.create(
            usuario=usuario,
            subtotal=0,
            impuesto=0,
            total=0,
            estado="PENDIENTE",
            **validated_data
        )

        for item in detalles_data:
            producto = item["producto"]
            cantidad = item["cantidad"]
            precio_unitario = producto.precio_base * order.moneda.tipo_cambio
            item_subtotal = precio_unitario * cantidad

            OrderDetail.objects.create(
                pedido=order,
                producto=producto,
                cantidad=cantidad,
                precio_unitario=precio_unitario,
                subtotal=item_subtotal
            )

            subtotal += item_subtotal

        impuesto = subtotal * 0.13
        total = subtotal + order.costo_envio + impuesto

        order.subtotal = subtotal
        order.impuesto = impuesto
        order.total = total
        order.save()

        return order