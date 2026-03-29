# GlobalTrade Connect — Analyse du Flux Métier & Plan d'Évolution

## 1. Le Flux Métier Cible (Processus Export Manuel Actuel)

Le schéma ci-dessous représente le flux actuel **sans système**, tel que décrit par le métier. Chaque étape contient un **point de douleur** identifié.

```mermaid
flowchart TD
    A([📧 Client étranger<br/>envoie demande par e-mail]) --> B

    subgraph STEP1["Étape 1 — Initiation & Saisie"]
        B[Commercial reçoit l'e-mail<br/>texte libre, non structuré]
        B --> B2[Ressaisie manuelle<br/>dans Excel]
        B2 -.->|❌ Perte de temps<br/>Risque d'erreur| B2
    end

    B2 --> C

    subgraph STEP2["Étape 2 — Qualification Interne"]
        C[Vérification disponibilité<br/>marchandise]
        C --> C2{Stock<br/>disponible ?}
        C2 -->|Oui| D
        C2 -->|Non| C3[Appel téléphonique<br/>au magasinier]
        C3 -.->|❌ Rupture du flux<br/>Système isolé| D
    end

    D --> E

    subgraph STEP3["Étape 3 — Sourcing Logistique"]
        E[Envoi e-mails aux<br/>transitaires DHL / FedEx / Maersk]
        E --> E2[Attente passive<br/>des réponses]
        E2 --> E3[Réponses en formats<br/>hétérogènes PDF / e-mail]
        E3 --> E4[Comparaison manuelle<br/>des tarifs]
        E4 -.->|❌ Goulot d'étranglement<br/>1-3 jours d'attente| F
    end

    F

    subgraph STEP4["Étape 4 — Consolidation & Offre"]
        F[Calcul du prix final<br/>Marchandise + Marge + Transport]
        F --> F2[Génération Facture Proforma<br/>sur Microsoft Word]
        F2 -.->|❌ Copier-coller manuel<br/>Risque d'erreur calcul| G
    end

    G

    subgraph STEP5["Étape 5 — Exécution Documentaire"]
        G{Client<br/>valide ?}
        G -->|Oui| G2[Préparation liasse documentaire<br/>Facture commerciale + Colisage + Douane]
        G2 -.->|❌ Saisie redondante<br/>Mêmes données sur N documents| H
        G -->|Non| A
    end

    H([✅ Expédition])

    style STEP1 fill:#fff3cd,stroke:#ffc107
    style STEP2 fill:#f8d7da,stroke:#dc3545
    style STEP3 fill:#f8d7da,stroke:#dc3545
    style STEP4 fill:#fff3cd,stroke:#ffc107
    style STEP5 fill:#fff3cd,stroke:#ffc107
```

---

## 2. Couverture Actuelle de GlobalTrade Connect

### Tableau de correspondance

| Étape Métier | Besoin Identifié | Implémenté ? | Service Concerné | Niveau de Couverture |
|---|---|---|---|---|
| **Étape 1** — Initiation | Saisie structurée d'une demande client | ⚠️ Partiel | `client-service` + `order-service` | Client enregistrable, mais pas de module **Demande/Devis** entrant |
| **Étape 2** — Qualification | Vérification stock disponible | ❌ Absent | *(non implémenté)* | Aucun champ stock sur `OrderLine` |
| **Étape 3** — Sourcing Logistique | Cotations multi-transporteurs en temps réel | ✅ Implémenté | `transport-service` | DHL / FedEx / Maersk simulés, cache 30 min |
| **Étape 4** — Offre Proforma | Calcul prix + génération Facture Proforma PDF | ⚠️ Partiel | `order-service` + `document-service` | `TotalAmount` calculé, PDF Invoice généré — mais pas de **Proforma** ni de **Marge** |
| **Étape 5** — Liasse documentaire | Facture commerciale + Colisage + Douane PDF | ⚠️ Partiel | `document-service` | `Invoice` + `CustomsDeclaration` générés — mais pas de **PackingList** |
| **Transversal** — Notifications | Alertes email à chaque étape clé | ⚠️ Partiel | `notif-service` | `OrderCreated` notifié — `OrderShipped` prêt mais non déclenché encore |

### Diagramme de couverture

```mermaid
pie title Couverture fonctionnelle vs besoins métier
    "Implémenté ✅" : 20
    "Partiel ⚠️" : 50
    "Absent ❌" : 30
```

---

## 3. Gaps Identifiés (Ce qui Manque)

```mermaid
mindmap
  root((Gaps<br/>GlobalTrade))
    Étape 1 Initiation
      Module Demande de Cotation
        Formulaire client externe
        Statut Devis / En attente / Accepté
      Pas de portail client
    Étape 2 Stock
      Aucun champ disponibilité
      Pas de service stock
    Étape 4 Offre
      Pas de Facture Proforma
      Pas de champ Marge
      Pas de calcul automatique Prix de vente
    Étape 5 Documents
      Pas de Liste de Colisage
      Pas de Liasse complète en un clic
    Transversal
      Pas de tableau de bord commercial
      Notifications partielles
```

---

## 4. Fonctionnalités Simples à Ajouter (Priorité Haute)

Les fonctionnalités suivantes sont **réalisables rapidement** car elles s'appuient sur l'architecture existante.

---

### 4.1 — Module Demande de Cotation (Devis)

**Pourquoi :** Résout l'Étape 1 — remplace l'e-mail non structuré par un formulaire web.

**Ce qu'il faut ajouter :**

```mermaid
erDiagram
    Quotation {
        int Id
        int ClientId
        string ClientEmail
        string Description
        decimal WeightKg
        string OriginCountry
        string DestinationCountry
        string Status
        DateTime CreatedAt
        DateTime ExpiresAt
    }
    Quotation ||--o{ QuotationLine : contains
    QuotationLine {
        int Id
        int QuotationId
        string ProductName
        int Quantity
        decimal UnitPrice
    }
```

**Statuts du Devis :**
```mermaid
stateDiagram-v2
    [*] --> Draft : Client soumet formulaire
    Draft --> Sent : Commercial envoie au client
    Sent --> Accepted : Client accepte
    Sent --> Rejected : Client refuse
    Accepted --> [*] : Converti en Commande (Order)
    Rejected --> [*]
```

**Effort estimé :** Nouveau microservice `quotation-service` ou extension de `order-service` — 1 à 2 jours.

---

### 4.2 — Champ Disponibilité Stock sur OrderLine

**Pourquoi :** Résout l'Étape 2 — évite l'appel téléphonique au magasinier.

**Modification minimale** dans `OrderLine` (order-service) :

```
OrderLine
  + StockAvailable (bool)     ← ajout simple
  + StockQuantity (int?)      ← optionnel
  + StockVerifiedAt (DateTime?)
```

**Effort estimé :** Modification de l'entité existante + migration EF — 2 heures.

---

### 4.3 — Facture Proforma PDF

**Pourquoi :** Résout l'Étape 4 — remplace le document Word manuel.

**Modification dans `document-service`** — ajouter un type de document :

```csharp
// TypeDocument.cs
public enum TypeDocument
{
    Invoice,
    ProformaInvoice,       // ← à ajouter
    CustomsDeclaration,
    OriginCertificate,
    PackingList            // ← à ajouter
}
```

Le PDF Proforma doit inclure :
- En-tête GlobalTrade + coordonnées
- Tableau des lignes : Produit / Quantité / Prix unitaire / Total
- Meilleure cotation transport (appel automatique à `transport-service`)
- **Prix final = Coût marchandise + Transport + Marge %**
- Mention "Document non définitif — Valable 30 jours"

**Effort estimé :** Extension du `QuestPdfGenerator` existant — 3 heures.

---

### 4.4 — Liste de Colisage (Packing List)

**Pourquoi :** Résout l'Étape 5 — généré automatiquement depuis les données de la commande.

**Contenu du PDF** :
| Référence colis | Produit | Quantité | Poids (kg) | Volume (m³) |
|---|---|---|---|---|
| BOX-001 | ... | ... | ... | ... |

**Effort estimé :** Extension du `QuestPdfGenerator` — 2 heures.

---

### 4.5 — Bouton "Générer Liasse Complète"

**Pourquoi :** Résout la saisie redondante de l'Étape 5 — un seul clic génère tous les documents depuis la commande validée.

**Nouvel endpoint** dans `document-service` :

```
POST /api/documents/bundle/{orderId}
→ Génère en parallèle :
    - Invoice (Facture commerciale)
    - CustomsDeclaration (Déclaration douanière)
    - OriginCertificate (Certificat d'origine)
    - PackingList (Liste de colisage)
→ Retourne un ZIP contenant les 4 PDFs
```

**Effort estimé :** Nouveau endpoint + logique de ZIP (`System.IO.Compression`) — 4 heures.

---

### 4.6 — Calculateur de Prix de Vente Intégré

**Pourquoi :** Résout le risque d'erreur de calcul de l'Étape 4.

**Nouveau champ sur `Order`** :

```
Order
  + MarginPercent (decimal)        ← % de marge appliqué
  + TransportCost (decimal)        ← meilleur tarif transport récupéré
  + SellingPrice (decimal)         ← calculé = TotalAmount + TransportCost + Marge
```

**Logique dans `OrderService.CreateAsync`** :
```
1. Calcule TotalAmount (lignes de commande)
2. Appelle TransportServiceClient → récupère meilleur tarif
3. SellingPrice = TotalAmount × (1 + MarginPercent/100) + TransportCost
```

**Effort estimé :** Modification de `Order` + logique dans `OrderService` — 3 heures.

---

## 5. Feuille de Route Recommandée

```mermaid
gantt
    title Plan d'implémentation — Fonctionnalités prioritaires
    dateFormat  YYYY-MM-DD
    section Sprint 1 — Données
        Champ stock sur OrderLine         :done, s1a, 2025-01-01, 1d
        TypeDocument ProformaInvoice      :done, s1b, 2025-01-01, 1d
        TypeDocument PackingList          :done, s1c, 2025-01-01, 1d
        Champ marge + prix vente sur Order:      s1d, 2025-01-02, 1d
    section Sprint 2 — Documents PDF
        PDF Proforma Invoice              :       s2a, 2025-01-03, 1d
        PDF Packing List                  :       s2b, 2025-01-03, 1d
        Endpoint bundle ZIP               :       s2c, 2025-01-04, 1d
    section Sprint 3 — Module Devis
        Entité Quotation                  :       s3a, 2025-01-06, 2d
        API CRUD Quotation                :       s3b, 2025-01-07, 2d
        Conversion Devis → Commande       :       s3c, 2025-01-09, 1d
    section Sprint 4 — Frontend
        Page Devis (formulaire)           :       s4a, 2025-01-10, 2d
        Page Commande avec calculateur    :       s4b, 2025-01-12, 2d
        Bouton Liasse documentaire        :       s4c, 2025-01-14, 1d
```

---

## 6. Architecture Cible Après Évolutions

```mermaid
graph TB
    subgraph FRONTEND["🖥️ Frontend React"]
        FE_LOGIN[Login]
        FE_DASH[Dashboard]
        FE_QUOT[Devis / Quotations]
        FE_ORD[Commandes]
        FE_DOCS[Documents]
        FE_TRANS[Transport]
    end

    subgraph GATEWAY["🔀 API Gateway :5000"]
        GW[Ocelot + JWT]
    end

    subgraph SERVICES["⚙️ Microservices"]
        AUTH[Auth :5006<br/>✅ Implémenté]
        CLIENT[Client :5002<br/>✅ Implémenté]
        QUOT[Quotation :5007<br/>🆕 À créer]
        ORDER[Order :5001<br/>⚠️ À étendre]
        TRANSPORT[Transport :5004<br/>✅ Implémenté]
        DOCUMENT[Document :5003<br/>⚠️ À étendre]
        NOTIF[Notif :5005<br/>⚠️ À étendre]
    end

    subgraph INFRA["🗄️ Infrastructure"]
        RMQ[RabbitMQ]
        DB_AUTH[(auth_db)]
        DB_CLI[(clients_db)]
        DB_QUOT[(quotations_db)]
        DB_ORD[(orders_db)]
        DB_DOC[(docs_db)]
        DB_NOT[(notif_db)]
    end

    FRONTEND --> GATEWAY
    GATEWAY --> AUTH
    GATEWAY --> CLIENT
    GATEWAY --> QUOT
    GATEWAY --> ORDER
    GATEWAY --> TRANSPORT
    GATEWAY --> DOCUMENT

    AUTH --- DB_AUTH
    CLIENT --- DB_CLI
    QUOT --- DB_QUOT
    ORDER --- DB_ORD
    DOCUMENT --- DB_DOC
    NOTIF --- DB_NOT

    ORDER -->|OrderCreatedEvent| RMQ
    ORDER -->|OrderShippedEvent| RMQ
    QUOT -->|QuotationAcceptedEvent| RMQ
    RMQ --> DOCUMENT
    RMQ --> NOTIF

    QUOT -->|Convertit en| ORDER
    ORDER -->|Appelle| TRANSPORT
    ORDER -->|Appelle| CLIENT

    style AUTH fill:#d4edda,stroke:#28a745
    style CLIENT fill:#d4edda,stroke:#28a745
    style TRANSPORT fill:#d4edda,stroke:#28a745
    style QUOT fill:#cce5ff,stroke:#004085
    style ORDER fill:#fff3cd,stroke:#856404
    style DOCUMENT fill:#fff3cd,stroke:#856404
    style NOTIF fill:#fff3cd,stroke:#856404
```

---

## 7. Résumé des Actions

| Priorité | Fonctionnalité | Effort | Impact Métier |
|---|---|---|---|
| 🔴 Haute | Champ stock disponible sur `OrderLine` | 2h | Étape 2 — Qualification |
| 🔴 Haute | Facture Proforma PDF | 3h | Étape 4 — Offre client |
| 🔴 Haute | Liste de Colisage PDF | 2h | Étape 5 — Douane |
| 🟡 Moyenne | Calculateur prix de vente (marge + transport) | 3h | Étape 4 — Consolidation |
| 🟡 Moyenne | Endpoint "Liasse Complète" ZIP | 4h | Étape 5 — Saisie redondante |
| 🟢 Normale | Module Devis / Quotation | 2 jours | Étape 1 — Initiation |
| 🟢 Normale | Notification `OrderShipped` déclenchée | 1h | Étape 5 — Suivi client |
