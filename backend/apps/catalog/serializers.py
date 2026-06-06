from rest_framework import serializers
from .models import Country, Category, Currency, ExchangeRateHistory, Language, Product, ProductTranslation, TaxRule, ShippingRule

class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = "__all__"

    def validate_codigo(self, value):
        return value.strip().upper()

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

    def validate_codigo(self, value):
        return value.strip().upper()

    def validate_tipo_cambio(self, value):
        if value <= 0:
            raise serializers.ValidationError("El tipo de cambio debe ser mayor a cero")
        return value

class ExchangeRateHistorySerializer(serializers.ModelSerializer):
    moneda_origen_codigo = serializers.CharField(source="moneda_origen.codigo", read_only=True)
    moneda_destino_codigo = serializers.CharField(source="moneda_destino.codigo", read_only=True)
    usuario_correo = serializers.CharField(source="usuario.correo", read_only=True)

    class Meta:
        model = ExchangeRateHistory
        fields = [
            "id",
            "moneda_origen",
            "moneda_origen_codigo",
            "moneda_destino",
            "moneda_destino_codigo",
            "tipo_cambio",
            "fecha_vigencia",
            "usuario",
            "usuario_correo",
        ]
        read_only_fields = ["id", "fecha_vigencia", "usuario"]

    def validate_tipo_cambio(self, value):
        if value <= 0:
            raise serializers.ValidationError("El tipo de cambio debe ser mayor a cero")
        return value

    def validate(self, data):
        if data.get("moneda_origen") == data.get("moneda_destino"):
            raise serializers.ValidationError("Las monedas deben ser diferentes")
        return data

class LanguageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Language
        fields = "__all__"

    def validate_codigo(self, value):
        return value.strip().lower()

class ProductTranslationSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source="producto.nombre", read_only=True)
    idioma_codigo = serializers.CharField(source="idioma.codigo", read_only=True)

    class Meta:
        model = ProductTranslation
        fields = [
            "id",
            "producto",
            "producto_nombre",
            "idioma",
            "idioma_codigo",
            "nombre",
            "descripcion",
            "estado",
        ]

class ProductSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source="categoria.nombre", read_only=True)
    stock_bajo = serializers.BooleanField(read_only=True)
    traducciones = ProductTranslationSerializer(many=True, read_only=True)
    precio_convertido = serializers.SerializerMethodField()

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
            "precio_convertido",
            "stock",
            "stock_minimo",
            "stock_bajo",
            "peso",
            "volumen",
            "estado",
            "fecha_creacion",
            "traducciones",
        ]
        read_only_fields = ["id", "fecha_creacion", "stock_bajo"]

    def get_precio_convertido(self, obj):
        request = self.context.get("request")
        moneda_id = request.query_params.get("moneda") if request else None

        if not moneda_id:
            return str(obj.precio_base)

        try:
            moneda = Currency.objects.get(id=moneda_id, estado=True)
            return str(obj.precio_base * moneda.tipo_cambio)
        except Currency.DoesNotExist:
            return str(obj.precio_base)

    def validate_precio_base(self, value):
        if value <= 0:
            raise serializers.ValidationError("El precio debe ser mayor a cero")
        return value

    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError("El stock no puede ser negativo")
        return value

    def validate_stock_minimo(self, value):
        if value < 0:
            raise serializers.ValidationError("El stock minimo no puede ser negativo")
        return value

    def validate_peso(self, value):
        if value < 0:
            raise serializers.ValidationError("El peso no puede ser negativo")
        return value

    def validate_volumen(self, value):
        if value < 0:
            raise serializers.ValidationError("El volumen no puede ser negativo")
        return value

    def validate_sku(self, value):
        value = value.strip().upper()
        queryset = Product.objects.filter(sku=value)
        if self.instance:
            queryset = queryset.exclude(id=self.instance.id)
        if queryset.exists():
            raise serializers.ValidationError("El SKU ya existe")
        return value

class TaxRuleSerializer(serializers.ModelSerializer):
    pais_nombre = serializers.CharField(source="pais.nombre", read_only=True)

    class Meta:
        model = TaxRule
        fields = [
            "id",
            "pais",
            "pais_nombre",
            "porcentaje",
            "descripcion",
            "estado",
        ]

    def validate_porcentaje(self, value):
        if value < 0:
            raise serializers.ValidationError("El porcentaje no puede ser negativo")
        return value

class ShippingRuleSerializer(serializers.ModelSerializer):
    pais_nombre = serializers.CharField(source="pais.nombre", read_only=True)

    class Meta:
        model = ShippingRule
        fields = [
            "id",
            "pais",
            "pais_nombre",
            "operador",
            "modalidad",
            "costo_base",
            "costo_por_kg",
            "tiempo_estimado",
            "estado",
        ]

    def validate_costo_base(self, value):
        if value < 0:
            raise serializers.ValidationError("El costo base no puede ser negativo")
        return value

    def validate_costo_por_kg(self, value):
        if value < 0:
            raise serializers.ValidationError("El costo por kg no puede ser negativo")
        return value