from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ServiceViewSet, EngagementViewSet, PaymentViewSet, dashboard

router = DefaultRouter()
router.register("services", ServiceViewSet)
router.register("engagements", EngagementViewSet)
router.register("payments", PaymentViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("dashboard/", dashboard, name="dashboard"),
]
