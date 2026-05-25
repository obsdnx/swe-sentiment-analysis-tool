from django.urls import path
from .views import (
    CompanyListView, CompanyDetailView,
    CompanyNewsView, CompanyHistoryView, SearchView,
)

urlpatterns = [
    path('companies/',                       CompanyListView.as_view()),
    path('companies/<str:symbol>/',          CompanyDetailView.as_view()),
    path('companies/<str:symbol>/news/',     CompanyNewsView.as_view()),
    path('companies/<str:symbol>/history/',  CompanyHistoryView.as_view()),
    path('search/',                          SearchView.as_view()),
]
