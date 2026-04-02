namespace GlobalTrade.Order.Domain.Entities;
public enum DemandStatus
{
    Pending,        // En attente
    StockVerified,  // Stock vérifié
    QuotePending,   // Cotation demandée
    QuoteReceived,  // Cotation reçue
    OfferSent,      // Offre envoyée
    Confirmed,      // Commande confirmée
    Shipped         // Expédié
}
