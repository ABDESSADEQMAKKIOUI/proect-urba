using GlobalTrade.Document.Application.DTOs;
using GlobalTrade.Document.Application.Interfaces;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using QuestPdfDocument = QuestPDF.Fluent.Document;

namespace GlobalTrade.Document.Infrastructure.Pdf;

public class QuestPdfGenerator : IPdfGenerator
{
    static QuestPdfGenerator() { QuestPDF.Settings.License = LicenseType.Community; }

    public Task<string> GenerateInvoiceAsync(int orderId, string outputPath)
    {
        QuestPdfDocument.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.Header().Text("GlobalTrade Connect").FontSize(20).Bold().AlignCenter();
                page.Content().Column(col =>
                {
                    col.Item().Text($"Invoice for Order #{orderId}").FontSize(14).Bold();
                    col.Item().Text($"Generated: {DateTime.UtcNow:yyyy-MM-dd HH:mm}");
                    col.Item().PaddingTop(10).Table(t =>
                    {
                        t.ColumnsDefinition(c => { c.RelativeColumn(); c.RelativeColumn(); });
                        t.Header(h => { h.Cell().Text("Field").Bold(); h.Cell().Text("Value").Bold(); });
                        t.Cell().Text("Order ID"); t.Cell().Text(orderId.ToString());
                        t.Cell().Text("Date"); t.Cell().Text(DateTime.UtcNow.ToString("yyyy-MM-dd"));
                    });
                });
                page.Footer().AlignCenter().Text("GlobalTrade Connect © 2024");
            });
        }).GeneratePdf(outputPath);
        return Task.FromResult(outputPath);
    }

    public Task<string> GenerateCustomsAsync(int orderId, string outputPath)
    {
        QuestPdfDocument.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.Header().Text("GlobalTrade Connect - Customs Declaration").FontSize(18).Bold().AlignCenter();
                page.Content().Column(col =>
                {
                    col.Item().Text($"Customs Declaration - Order #{orderId}").FontSize(14);
                    col.Item().Text($"Date: {DateTime.UtcNow:yyyy-MM-dd}");
                });
                page.Footer().AlignCenter().Text("GlobalTrade Connect © 2024");
            });
        }).GeneratePdf(outputPath);
        return Task.FromResult(outputPath);
    }

    public Task<string> GenerateProformaAsync(OrderData order, string outputPath)
    {
        QuestPdfDocument.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);

                page.Header().Column(h =>
                {
                    h.Item().Text("GlobalTrade Connect").FontSize(22).Bold().AlignCenter();
                    h.Item().Text("FACTURE PROFORMA").FontSize(14).AlignCenter().FontColor(Colors.Grey.Darken2);
                    h.Item().PaddingTop(4).LineHorizontal(1);
                });

                page.Content().PaddingTop(10).Column(col =>
                {
                    // Order meta
                    col.Item().Table(t =>
                    {
                        t.ColumnsDefinition(c => { c.RelativeColumn(); c.RelativeColumn(); });
                        t.Cell().Text("Référence commande :").Bold();
                        t.Cell().Text(order.Reference);
                        t.Cell().Text("Date :").Bold();
                        t.Cell().Text(order.OrderDate.ToString("dd/MM/yyyy"));
                        t.Cell().Text("Client :").Bold();
                        t.Cell().Text(order.ClientEmail);
                        t.Cell().Text("Devise :").Bold();
                        t.Cell().Text(order.Currency);
                    });

                    col.Item().PaddingTop(16).Text("Détail des produits").FontSize(12).Bold();

                    // Lines table
                    col.Item().PaddingTop(6).Table(t =>
                    {
                        t.ColumnsDefinition(c =>
                        {
                            c.RelativeColumn(3);
                            c.RelativeColumn();
                            c.RelativeColumn();
                            c.RelativeColumn();
                            c.RelativeColumn();
                        });
                        t.Header(h =>
                        {
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Produit").Bold();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Qté").Bold().AlignRight();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Prix unitaire").Bold().AlignRight();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Poids (kg)").Bold().AlignRight();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Total").Bold().AlignRight();
                        });
                        foreach (var line in order.Lines)
                        {
                            var lineTotal = line.Quantity * line.UnitPrice;
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text(line.ProductName);
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text(line.Quantity.ToString()).AlignRight();
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text($"{line.UnitPrice:N2}").AlignRight();
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text($"{line.WeightKg:N3}").AlignRight();
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text($"{lineTotal:N2}").AlignRight();
                        }
                    });

                    // Price summary
                    col.Item().PaddingTop(16).AlignRight().Table(t =>
                    {
                        t.ColumnsDefinition(c => { c.ConstantColumn(200); c.ConstantColumn(100); });
                        t.Cell().Text("Coût marchandise :").Bold();
                        t.Cell().Text($"{order.TotalAmount:N2} {order.Currency}").AlignRight();
                        t.Cell().Text("Coût transport :").Bold();
                        t.Cell().Text($"{order.TransportCost:N2} {order.Currency}").AlignRight();
                        t.Cell().Text($"Marge ({order.MarginPercent:N1}%) :").Bold();
                        t.Cell().Text($"{order.TotalAmount * order.MarginPercent / 100m:N2} {order.Currency}").AlignRight();
                        t.Cell().Background(Colors.Grey.Lighten2).Text("PRIX DE VENTE TOTAL :").Bold();
                        t.Cell().Background(Colors.Grey.Lighten2).Text($"{order.SellingPrice:N2} {order.Currency}").AlignRight().Bold();
                    });

                    col.Item().PaddingTop(20).Background(Colors.Yellow.Lighten4).Padding(8)
                        .Text("Document non définitif — Valable 30 jours à compter de la date d'émission.")
                        .FontSize(9).Italic().FontColor(Colors.Grey.Darken2);
                });

                page.Footer().AlignCenter().Text("GlobalTrade Connect © 2024 — Facture Proforma");
            });
        }).GeneratePdf(outputPath);
        return Task.FromResult(outputPath);
    }

    public Task<string> GeneratePackingListAsync(OrderData order, string outputPath)
    {
        QuestPdfDocument.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);

                page.Header().Column(h =>
                {
                    h.Item().Text("GlobalTrade Connect").FontSize(22).Bold().AlignCenter();
                    h.Item().Text("LISTE DE COLISAGE / PACKING LIST").FontSize(14).AlignCenter().FontColor(Colors.Grey.Darken2);
                    h.Item().PaddingTop(4).LineHorizontal(1);
                });

                page.Content().PaddingTop(10).Column(col =>
                {
                    col.Item().Table(t =>
                    {
                        t.ColumnsDefinition(c => { c.RelativeColumn(); c.RelativeColumn(); });
                        t.Cell().Text("Référence commande :").Bold();
                        t.Cell().Text(order.Reference);
                        t.Cell().Text("Date d'expédition :").Bold();
                        t.Cell().Text(DateTime.UtcNow.ToString("dd/MM/yyyy"));
                        t.Cell().Text("Destinataire :").Bold();
                        t.Cell().Text(order.ClientEmail);
                    });

                    col.Item().PaddingTop(16).Text("Détail des colis").FontSize(12).Bold();

                    col.Item().PaddingTop(6).Table(t =>
                    {
                        t.ColumnsDefinition(c =>
                        {
                            c.ConstantColumn(80);
                            c.RelativeColumn(3);
                            c.RelativeColumn();
                            c.RelativeColumn();
                            c.RelativeColumn();
                        });
                        t.Header(h =>
                        {
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Référence colis").Bold();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Produit").Bold();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Quantité").Bold().AlignRight();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Poids (kg)").Bold().AlignRight();
                            h.Cell().Background(Colors.Grey.Lighten2).Padding(4).Text("Stock OK").Bold().AlignCenter();
                        });

                        int boxNumber = 1;
                        foreach (var line in order.Lines)
                        {
                            var totalWeight = line.WeightKg * line.Quantity;
                            var stockOk = line.StockAvailable ? "✓" : "✗";
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text($"BOX-{boxNumber++:D3}");
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text(line.ProductName);
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text(line.Quantity.ToString()).AlignRight();
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text($"{totalWeight:N3}").AlignRight();
                            t.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten3).Padding(4).Text(stockOk).AlignCenter();
                        }
                    });

                    // Totals
                    var totalQty = order.Lines.Sum(l => l.Quantity);
                    var totalKg = order.Lines.Sum(l => l.WeightKg * l.Quantity);

                    col.Item().PaddingTop(12).AlignRight().Table(t =>
                    {
                        t.ColumnsDefinition(c => { c.ConstantColumn(180); c.ConstantColumn(100); });
                        t.Cell().Text("Total colis :").Bold();
                        t.Cell().Text(order.Lines.Count.ToString()).AlignRight();
                        t.Cell().Text("Total unités :").Bold();
                        t.Cell().Text(totalQty.ToString()).AlignRight();
                        t.Cell().Background(Colors.Grey.Lighten2).Text("Poids total brut :").Bold();
                        t.Cell().Background(Colors.Grey.Lighten2).Text($"{totalKg:N3} kg").AlignRight().Bold();
                    });

                    col.Item().PaddingTop(30).Row(r =>
                    {
                        r.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Signature expéditeur :").Bold();
                            c.Item().PaddingTop(30).LineHorizontal(1);
                        });
                        r.ConstantItem(40);
                        r.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Signature destinataire :").Bold();
                            c.Item().PaddingTop(30).LineHorizontal(1);
                        });
                    });
                });

                page.Footer().AlignCenter().Text("GlobalTrade Connect © 2024 — Liste de Colisage");
            });
        }).GeneratePdf(outputPath);
        return Task.FromResult(outputPath);
    }
}
