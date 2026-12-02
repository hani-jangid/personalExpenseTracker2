
import json
import re

from decimal import Decimal, InvalidOperation
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Budget, Transaction


@csrf_exempt
def budget_api(request):
    if request.method == "GET":
        month = request.GET.get("month")

        if not month:
            return JsonResponse(
                {"error": "Please provide a month, e.g. 2026-12"},
                status=400
            )

        budget = Budget.objects.filter(month=month).first()

        if not budget:
            return JsonResponse(
                {"month": month, "amount": "0.00"},
                status=200
            )

        return JsonResponse({
            "id": budget.id,
            "month": budget.month,
            "amount": str(budget.amount)
        })

    elif request.method == "POST":
        try:
            data = json.loads(request.body)
            month = data.get("month", "")
            amount = Decimal(str(data.get("amount", "")))

            if not re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])", month):
                return JsonResponse(
                    {"error": "Invalid month format. Use YYYY-MM."},
                    status=400
                )

            if not amount.is_finite() or amount <= 0:
                return JsonResponse(
                    {"error": "Budget must be greater than zero."},
                    status=400
                )

            budget, created = Budget.objects.update_or_create(
                month=month,
                defaults={"amount": amount}
            )

            return JsonResponse({
                "message": "Budget saved successfully",
                "id": budget.id,
                "month": budget.month,
                "amount": str(budget.amount)
            }, status=201 if created else 200)

        except (ValueError, TypeError, InvalidOperation):
            return JsonResponse(
                {"error": "Please provide valid budget details."},
                status=400
            )

    return JsonResponse(
        {"error": "Method not allowed"},
        status=405
    )

@csrf_exempt
def transaction_api(request):

    if request.method == "GET":
        transactions = Transaction.objects.all().order_by("-date", "-id")

        data = [
            {
                "id": t.id,
                "type": t.type,
                "title": t.title,
                "amount": str(t.amount),
                "category": t.category,
                "date": t.date.isoformat(),
                "description": t.description,
            }
            for t in transactions
        ]

        return JsonResponse(data, safe=False)

    elif request.method == "POST":
        try:
            data = json.loads(request.body)

            transaction = Transaction.objects.create(
                type=data["type"],
                title=data["title"],
                amount=Decimal(str(data["amount"])),
                category=data["category"],
                date=data["date"],
                description=data.get("description", "")
            )

            return JsonResponse({
                "message": "Transaction saved successfully",
                "id": transaction.id
            }, status=201)

        except (ValueError, TypeError, KeyError, InvalidOperation):
            return JsonResponse(
                {"error": "Invalid transaction details"},
                status=400
            )

    return JsonResponse(
        {"error": "Method not allowed"},
        status=405
    )




