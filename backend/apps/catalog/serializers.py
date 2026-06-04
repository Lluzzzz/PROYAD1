from rest_framework import serializers
from .models import Category, Currency, Language, Product

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"

    def validate_nombre(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("El nombre debe tener al menos 2 caracteres")
        return value

class CurrencySerializer(serializers.ModelSerializer):
    class Meta:
        model = Currency
        fields = "__all__"

    def validate_tipo_cambio(self, value):
        if value <= 0:
            raise serializers.ValidationError("El tipo de cambio debe ser mayor a cero")
        return value

class LanguageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Language
        fields = "__all__"

class ProductSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source="categoria.nombre", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "categoria",
            "categoria_nombre",
            "sku",
            "nombre",
            "descripcion",
            "imagen",
            "precio_base",
            "stock",
            "peso",
            "estado",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "fecha_creacion"]

    def validate_precio_base(self, value):
        if value <= 0:
            raise serializers.ValidationError("El precio debe ser mayor a cero")
        return value

    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError("El stock no puede ser negativo")
        return value

    def validate_sku(self, value):
        value = value.strip().upper()
        queryset = Product.objects.filter(sku=value)
        if self.instance:
            queryset = queryset.exclude(id=self.instance.id)
        if queryset.exists():
            raise serializers.ValidationError("El SKU ya existe")
        return value