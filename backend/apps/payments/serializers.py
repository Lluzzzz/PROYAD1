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
        read_only_fields = ["id", "fecha_pago"]

    def validate_monto(self, value):
        if value <= 0:
            raise serializers.ValidationError("El monto debe ser mayor a cero")
        return value

    def validate(self, data):
        pedido = data.get("pedido")
        monto = data.get("monto")

        if pedido and monto and monto != pedido.total:
            raise serializers.ValidationError("El monto debe ser igual al total del pedido")

        return data

    def create(self, validated_data):
        payment = Payment.objects.create(**validated_data)

        if payment.estado == "APROBADO":
            payment.pedido.estado = "PAGADO"
            payment.pedido.save()

        return payment

    def update(self, instance, validated_data):
        for key, value in validated_data.items():
            setattr(instance, key, value)

        instance.save()

        if instance.estado == "APROBADO":
            instance.pedido.estado = "PAGADO"
            instance.pedido.save()

        if instance.estado in ["RECHAZADO", "VENCIDO"]:
            instance.pedido.estado = "CANCELADO"
            instance.pedido.save()

        return instance