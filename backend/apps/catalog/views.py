from rest_framework import viewsets
from .models import Country, Category, Currency, ExchangeRateHistory, Language, Product, ProductTranslation, TaxRule, ShippingRule
from .serializers import CountrySerializer, CategorySerializer, CurrencySerializer, ExchangeRateHistorySerializer, LanguageSerializer, ProductSerializer, ProductTranslationSerializer, TaxRuleSerializer, ShippingRuleSerializer
from apps.users.permissions import IsAdminOrReadOnly, IsAdmin

class CountryViewSet(viewsets.ModelViewSet):
    queryset = Country.objects.all().order_by("nombre")
    serializer_class = CountrySerializer
    permission_classes = [IsAdminOrReadOnly]

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("-id")
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]

class CurrencyViewSet(viewsets.ModelViewSet):
    queryset = Currency.objects.all().order_by("-id")
    serializer_class = CurrencySerializer
    permission_classes = [IsAdminOrReadOnly]

class ExchangeRateHistoryViewSet(viewsets.ModelViewSet):
    queryset = ExchangeRateHistory.objects.select_related("moneda_origen", "moneda_destino", "usuario").all().order_by("-id")
    serializer_class = ExchangeRateHistorySerializer
    permission_classes = [IsAdmin]

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

class LanguageViewSet(viewsets.ModelViewSet):
    queryset = Language.objects.all().order_by("-id")
    serializer_class = LanguageSerializer
    permission_classes = [IsAdminOrReadOnly]

class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Product.objects.select_related("categoria").prefetch_related("traducciones").all().order_by("-id")

        categoria = self.request.query_params.get("categoria")
        nombre = self.request.query_params.get("nombre")
        disponible = self.request.query_params.get("disponible")
        precio_min = self.request.query_params.get("precio_min")
        precio_max = self.request.query_params.get("precio_max")

        if categoria:
            queryset = queryset.filter(categoria_id=categoria)

        if nombre:
            queryset = queryset.filter(nombre__icontains=nombre)

        if disponible == "true":
            queryset = queryset.filter(stock__gt=0, estado=True)

        if precio_min:
            queryset = queryset.filter(precio_base__gte=precio_min)

        if precio_max:
            queryset = queryset.filter(precio_base__lte=precio_max)

        return queryset

class ProductTranslationViewSet(viewsets.ModelViewSet):
    queryset = ProductTranslation.objects.select_related("producto", "idioma").all().order_by("-id")
    serializer_class = ProductTranslationSerializer
    permission_classes = [IsAdminOrReadOnly]

class TaxRuleViewSet(viewsets.ModelViewSet):
    queryset = TaxRule.objects.select_related("pais").all().order_by("-id")
    serializer_class = TaxRuleSerializer
    permission_classes = [IsAdminOrReadOnly]

class ShippingRuleViewSet(viewsets.ModelViewSet):
    queryset = ShippingRule.objects.select_related("pais").all().order_by("-id")
    serializer_class = ShippingRuleSerializer
    permission_classes = [IsAdminOrReadOnly]