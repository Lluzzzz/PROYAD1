from rest_framework import serializers
from .models import Shipping

class ShippingSerializer(serializers.ModelSerializer):
    pedido_estado = serializers.CharField(source="pedido.estado", read_only=True)

    class Meta:
        model = Shipping
        fields = [
            "id",
            "pedido",
            "pedido_estado",
            "operador",
            "tracking",
            "pais_destino",
            "costo",
            "estado",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "tracking", "fecha_creacion"]

    def validate_costo(self, value):
        if value < 0:
            raise serializers.ValidationError("El costo no puede ser negativo")
        return value

    def validate(self, data):
        pedido = data.get("pedido") or self.instance.pedido

        if pedido.estado not in ["PAGADO", "EN_PREPARACION", "DESPACHADO"]:
            raise serializers.ValidationError("Solo se puede crear envio para pedidos pagados o en proceso")

        return data