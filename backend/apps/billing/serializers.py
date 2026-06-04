from rest_framework import serializers
from .models import Invoice

class InvoiceSerializer(serializers.ModelSerializer):
    pedido_estado = serializers.CharField(source="pedido.estado", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "id",
            "pedido",
            "pedido_estado",
            "numero",
            "monto_total",
            "impuesto",
            "estado",
            "fecha_emision",
        ]
        read_only_fields = ["id", "fecha_emision"]

    def validate(self, data):
        pedido = data.get("pedido")

        if pedido and pedido.estado not in ["PAGADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO"]:
            raise serializers.ValidationError("Solo se puede emitir factura para pedidos pagados")

        if pedido:
            data["monto_total"] = pedido.total
            data["impuesto"] = pedido.impuesto

        return data