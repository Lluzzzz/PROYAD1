from rest_framework import serializers
from .models import Payment

class PaymentSerializer(serializers.ModelSerializer):
    pedido_estado = serializers.CharField(source="pedido.estado", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id",
            "pedido",
            "pedido_estado",
            "metodo",
            "monto",
            "moneda",
            "token_transaccion",
            "estado",
            "fecha_pago",
        ]
        read_only_fields = ["id", "token_transaccion", "fecha_pago"]

    def validate_monto(self, value):
        if value <= 0:
            raise serializers.ValidationError("El monto debe ser mayor a cero")
        return value

    def validate(self, data):
        pedido = data.get("pedido") or self.instance.pedido
        monto = data.get("monto") or self.instance.monto

        if pedido.estado not in ["PENDIENTE", "PAGADO"]:
            raise serializers.ValidationError("El pedido no esta disponible para pago")

        if monto != pedido.total:
            raise serializers.ValidationError("El monto debe ser igual al total del pedido")

        return data