from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Sum
from .models import Service, Engagement, Payment
from .serializers import ServiceSerializer, EngagementSerializer, PaymentSerializer

class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    search_fields = ["name", "description"]
    ordering_fields = ["name", "price", "created_at"]

class EngagementViewSet(viewsets.ModelViewSet):
    queryset = Engagement.objects.select_related("service").all()
    serializer_class = EngagementSerializer
    search_fields = ["customer_name", "email", "phone"]
    ordering_fields = ["created_at", "customer_name"]

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related("engagement", "engagement__service").all()
    serializer_class = PaymentSerializer
    search_fields = ["engagement__customer_name"]
    ordering_fields = ["payment_date", "amount"]

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get("status")
        if status:
            queryset = queryset.filter(status=status)
        return queryset

@api_view(["GET"])
def dashboard(request):
    return Response({
        "total_services": Service.objects.count(),
        "active_services": Service.objects.filter(is_active=True).count(),
        "total_engagements": Engagement.objects.count(),
        "pending_engagements": Engagement.objects.filter(status="Pending").count(),
        "completed_engagements": Engagement.objects.filter(status="Completed").count(),
        "total_paid_amount": Payment.objects.filter(status="Paid").aggregate(total=Sum("amount"))["total"] or 0,
    })
