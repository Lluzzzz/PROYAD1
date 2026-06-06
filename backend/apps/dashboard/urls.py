from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DashboardStatsView, AuditViewSet, NotificationViewSet

router = DefaultRouter()
router.register(r"audits", AuditViewSet, basename="audits")
router.register(r"notifications", NotificationViewSet, basename="notifications")

urlpatterns = [
    path("dashboard/stats/", DashboardStatsView.as_view(), name="dashboard_stats"),
    path("", include(router.urls)),
]