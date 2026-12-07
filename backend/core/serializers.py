from rest_framework import serializers
from .models import Service, Engagement, Payment

class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = "__all__"

    def validate_name(self, value):
        value = value.strip()
        qs = Service.objects.filter(name__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A service with this name already exists.")
        return value

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError("Price cannot be negative.")
        return value


class EngagementSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source="service.name", read_only=True)

    class Meta:
        model = Engagement
        fields = "__all__"

    def validate(self, attrs):
        service = attrs.get("service", getattr(self.instance, "service", None))
        if service and not service.is_active:
            raise serializers.ValidationError({"service": "Please select an active service."})
        return attrs


class PaymentSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="engagement.customer_name", read_only=True)
    service_name = serializers.CharField(source="engagement.service.name", read_only=True)

    class Meta:
        model = Payment
        fields = "__all__"
