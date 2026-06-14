from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ReturnRequestViewSet, RefundViewSet

router = DefaultRouter()
router.register(r"returns", ReturnRequestViewSet, basename="returns")
router.register(r"refunds", RefundViewSet, basename="refunds")

urlpatterns = [
    path("", include(router.urls)),
]