from rest_framework import viewsets
from .models import Category, Currency, Language, Product
from .serializers import CategorySerializer, CurrencySerializer, LanguageSerializer, ProductSerializer
from apps.users.permissions import IsAdminOrReadOnly

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("-id")
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]

class CurrencyViewSet(viewsets.ModelViewSet):
    queryset = Currency.objects.all().order_by("-id")
    serializer_class = CurrencySerializer
    permission_classes = [IsAdminOrReadOnly]

class LanguageViewSet(viewsets.ModelViewSet):
    queryset = Language.objects.all().order_by("-id")
    serializer_class = LanguageSerializer
    permission_classes = [IsAdminOrReadOnly]

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("categoria").all().order_by("-id")
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]