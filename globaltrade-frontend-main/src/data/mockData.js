export const mockProducts = [
  { id: 1, name: "Argan Oil Premium",      unit: "Litre",        pricePerUnit: 45.00,  stock: 2400  },
  { id: 2, name: "Phosphate Rock Grade A", unit: "Tonne",        pricePerUnit: 120.00, stock: 5000  },
  { id: 3, name: "Sardine Conserves",      unit: "Carton (24u)", pricePerUnit: 28.50,  stock: 8000  },
  { id: 4, name: "Leather Goods (Tanned)", unit: "kg",           pricePerUnit: 15.00,  stock: 3200  },
  { id: 5, name: "Saffron (Taliouine)",    unit: "gram",         pricePerUnit: 0.85,   stock: 50000 }
];

// 7 statuts dans l'ordre chronologique exact du workflow
export const STATUS = {
  PENDING:        "En attente",          // client a soumis
  STOCK_OK:       "Stock vérifié",       // exportateur a confirmé stock → SOA déclenché automatiquement
  QUOTE_PENDING:  "Cotation demandée",   // SOA appelé, transitaire pas encore répondu
  QUOTE_RECEIVED: "Cotation reçue",      // transitaire a soumis son fret
  OFFER_SENT:     "Offre envoyée",       // exportateur a envoyé l'offre au client
  CONFIRMED:      "Commande confirmée",  // client a confirmé → devient order
  SHIPPED:        "Expédié",             // exportateur a expédié
};

export const STATUS_COLOR = {
  "En attente":          "s-pending",
  "Stock vérifié":       "s-stock",
  "Cotation demandée":   "s-quote-req",
  "Cotation reçue":      "s-quoted",
  "Offre envoyée":       "s-offer",
  "Commande confirmée":  "s-confirmed",
  "Expédié":             "s-shipped",
};

export const WORKFLOW_STEPS = [
  { key: "En attente",         label: "Demande soumise",   actor: "Client"       },
  { key: "Stock vérifié",      label: "Stock vérifié",     actor: "Exportateur"  },
  { key: "Cotation demandée",  label: "Tarif demandé",    actor: "Système"     },
  { key: "Cotation reçue",     label: "Fret reçu",         actor: "Transitaire"  },
  { key: "Offre envoyée",      label: "Offre envoyée",     actor: "Exportateur"  },
  { key: "Commande confirmée", label: "Commande confirmée",actor: "Client"       },
  { key: "Expédié",            label: "Expédié",           actor: "Exportateur"  }
];

let _id = 3;
export const generateId = () => ++_id;

// eslint-disable-next-line no-sparse-arrays
export const mockDemands = [
  {
    id: 1,
    reference: "COT-2025-001",
    clientEmail: "hans@meridian.de",
    clientName: "Hans Müller",
    clientCompany: "Meridian Trade GmbH",
    clientCountry: "Germany",
    product: mockProducts[0],
    quantity: 500,
    destination: "Hamburg, DE",
    notes: "Livraison souhaitée avant fin juin.",
    status: "Expédié",
    createdAt: "2025-06-01",
    // hardcodé frontend — sera remplacé par backend
    merchandiseCost: 22500.00,
    transport: 1250.00,
    totalOffer: 23750.00,
  },
  {
    id: 2,
    reference: "COT-2025-002",
    clientEmail: "hans@meridian.de",
    clientName: "Hans Müller",
    clientCompany: "Meridian Trade GmbH",
    clientCountry: "Germany",
    product: mockProducts[3],
    quantity: 800,
    destination: "Berlin, DE",
    notes: "",
    status: "Offre envoyée",
    createdAt: "2025-06-18",
    merchandiseCost: 12000.00,
    transport: 2100.00,
    totalOffer: 14100.00,
  },
  {
    id: 3,
    reference: "COT-2025-003",
    clientEmail: "hans@meridian.de",
    clientName: "Hans Müller",
    clientCompany: "Meridian Trade GmbH",
    clientCountry: "Germany",
    product: mockProducts[2],
    quantity: 150,
    destination: "Munich, DE",
    notes: "Livraison avant le 30 juin.",
    status: "Cotation demandée",
    createdAt: "2025-06-22",
    merchandiseCost: 4275.00,
    transport: null,
    totalOffer: null,
  },
,
  {
    id: 4,
    reference: "COT-2025-004",
    clientEmail: "hans@meridian.de",
    clientName: "Hans Müller",
    clientCompany: "Meridian Trade GmbH",
    clientCountry: "Germany",
    product: mockProducts[1],
    quantity: 20,
    destination: "Hamburg, DE",
    notes: "Livraison souhaitée pour juillet.",
    status: "En attente",
    createdAt: "2025-06-25",
    merchandiseCost: 2400.00,
    transport: null,
    totalOffer: null,
  }
];
