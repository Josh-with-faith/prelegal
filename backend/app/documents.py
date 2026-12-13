"""Registro de los documentos soportados: roles de las partes y campos a rellenar.

Los nombres de campo (label) coinciden con los <span class="*_link"> de las plantillas.
Los campos `inline` se sustituyen dentro del texto; el resto aparece en la portada (Key Terms).
"""
import os
from dataclasses import dataclass, field
from pathlib import Path

TEMPLATES_DIR = Path(os.environ.get("TEMPLATES_DIR", Path(__file__).resolve().parents[2] / "templates"))


@dataclass(frozen=True)
class Role:
    key: str
    label: str


@dataclass(frozen=True)
class Field:
    key: str
    label: str
    help: str
    inline: bool = False


@dataclass(frozen=True)
class Document:
    slug: str
    name: str
    description: str
    template: str  # archivo en templates/
    roles: tuple[Role, Role]
    terms: tuple[Field, ...]
    fields: tuple[Field, ...] = field(init=False)

    def __post_init__(self):
        party = tuple(
            f
            for r in self.roles
            for f in (
                Field(f"{r.key}_company", f"{r.label} company name", f"Legal name of the {r.label}"),
                Field(f"{r.key}_name", f"{r.label} signatory name", f"Person signing for the {r.label}"),
                Field(f"{r.key}_title", f"{r.label} signatory title", f"Job title of the {r.label} signatory"),
                Field(f"{r.key}_address", f"{r.label} notice address", f"Email or postal address for notices to the {r.label}"),
            )
        )
        object.__setattr__(self, "fields", self.terms + party)

    def read_template(self) -> str:
        return (TEMPLATES_DIR / self.template).read_text(encoding="utf-8")


def _f(label: str, help: str, inline: bool = False) -> Field:
    return Field(label.lower().replace(" ", "_").replace("-", "_"), label, help, inline)


EFFECTIVE = _f("Effective Date", "Date the agreement takes effect, written like 'December 13, 2026'", True)
LAW = _f("Governing Law", "Governing law as a phrase, e.g. 'the laws of the State of Delaware'", True)
COURTS = _f("Chosen Courts", "Courts for disputes, e.g. 'state or federal courts located in New Castle, DE'", True)
CAP = _f("General Cap Amount", "Cap on each party's liability, e.g. 'the fees paid in the 12 months before the claim'")
INCREASED_CAP = _f("Increased Cap Amount", "Higher liability cap for Increased Claims, if any")
INCREASED = _f("Increased Claims", "Claims subject to the increased cap (e.g. data breach), if any")
UNLIMITED = _f("Unlimited Claims", "Claims with no liability cap, if any")
WARRANTIES = _f("Additional Warranties", "Extra warranties given by the provider, if any")
DPA = _f("DPA", "Whether a Data Processing Agreement applies and which one, if any")
PROVIDER_CLAIMS = _f("Provider Covered Claims", "Claims the provider will defend/indemnify (e.g. IP infringement)")
CUSTOMER_CLAIMS = _f("Customer Covered Claims", "Claims the customer will defend/indemnify (e.g. misuse of the service)")
SUBSCRIPTION = _f("Subscription Period", "Length of the subscription, e.g. '12 months'")
ORDER_DATE = _f("Order Date", "Date of the order")
NON_RENEWAL = _f("Non-Renewal Notice Date", "How far ahead notice of non-renewal must be given, e.g. '30 days before renewal'")
SERVICE_ROLES = (Role("provider", "Provider"), Role("customer", "Customer"))

DOCUMENTS: tuple[Document, ...] = (
    Document(
        "mutual-nda", "Mutual Non-Disclosure Agreement",
        "Each party may disclose and receive confidential information (Common Paper Mutual NDA).",
        "Mutual-NDA.md", (Role("party1", "Party 1"), Role("party2", "Party 2")),
        (
            _f("Purpose", "How Confidential Information may be used", True),
            _f("Effective Date", "Date the MNDA takes effect, written like 'December 13, 2026'", True),
            _f("MNDA Term", "Length of the MNDA, as a phrase like '1 year(s) from Effective Date' or 'until terminated'", True),
            _f("Term of Confidentiality", "How long information stays protected, e.g. '2 year(s) from Effective Date' or 'in perpetuity'", True),
            _f("Governing Law", "A US state name only, e.g. 'Delaware'", True),
            _f("Jurisdiction", "City or county and state, e.g. 'New Castle, DE'", True),
            _f("MNDA Modifications", "Optional changes to the standard terms"),
        ),
    ),
    Document(
        "cloud-service-agreement", "Cloud Service Agreement",
        "Standard agreement for providing access to a cloud service (SaaS) on a subscription basis.",
        "CSA.md", SERVICE_ROLES,
        (EFFECTIVE, SUBSCRIPTION, ORDER_DATE, NON_RENEWAL,
         _f("Technical Support", "Support the provider includes, e.g. 'business hours email support'"),
         LAW, COURTS, CAP, INCREASED_CAP, INCREASED, UNLIMITED, DPA, PROVIDER_CLAIMS, CUSTOMER_CLAIMS),
    ),
    Document(
        "service-level-agreement", "Service Level Agreement",
        "Uptime and support commitments and remedies for a cloud service.",
        "SLA.md", SERVICE_ROLES,
        (SUBSCRIPTION,
         _f("Target Uptime", "Monthly availability target, e.g. '99.9%'"),
         _f("Uptime Credit", "Credit when uptime is missed, e.g. '10% of monthly fees'"),
         _f("Scheduled Downtime", "Planned maintenance windows that don't count as downtime"),
         _f("Target Response Time", "Support response target, e.g. '4 business hours'"),
         _f("Response Time Credit", "Credit when response time is missed"),
         _f("Support Channel", "How the customer contacts support, e.g. 'support@provider.com'")),
    ),
    Document(
        "data-processing-agreement", "Data Processing Agreement",
        "Terms governing the processing of personal data by a provider on behalf of a customer.",
        "DPA.md", SERVICE_ROLES,
        (_f("Agreement", "Name of the main agreement this DPA is attached to, e.g. 'Cloud Service Agreement'"),
         _f("Nature and Purpose of Processing", "What processing is done and why"),
         _f("Categories of Personal Data", "Types of personal data processed"),
         _f("Categories of Data Subjects", "Whose data is processed, e.g. 'customer's employees and end users'"),
         _f("Special Category Data", "Sensitive data processed, or 'None'"),
         _f("Special Category Data Restrictions or Safeguards", "Safeguards for sensitive data, if any"),
         _f("Duration of Processing", "How long data is processed"),
         _f("Frequency of Transfer", "How often data is transferred, e.g. 'continuous'"),
         _f("Approved Subprocessors", "Subprocessors the customer has approved"),
         _f("Provider Security Contact", "Contact for security matters"),
         _f("Security Policy", "Provider security policy that applies"),
         _f("Governing Member State", "EU member state whose law governs, if applicable")),
    ),
    Document(
        "design-partner-agreement", "Design Partner Agreement",
        "Early-access use of a product by a design partner in exchange for feedback.",
        "Design-Partner-Agreement.md", (Role("provider", "Provider"), Role("partner", "Partner")),
        (EFFECTIVE,
         _f("Term", "How long the design partner program lasts, e.g. '6 months'"),
         _f("Program", "Description of the design partner program"),
         _f("Fees", "Fees the partner pays, or 'None'"),
         _f("Notice Address", "Address for legal notices"),
         LAW, COURTS),
    ),
    Document(
        "professional-services-agreement", "Professional Services Agreement",
        "Terms for professional services performed under statements of work (SOWs).",
        "PSA.md", SERVICE_ROLES,
        (EFFECTIVE, _f("SOW Term", "How long statements of work run by default"), LAW, COURTS,
         CAP, INCREASED_CAP, INCREASED, UNLIMITED, WARRANTIES,
         _f("Insurance Minimums", "Minimum insurance the provider must carry"),
         _f("Customer Policies", "Customer policies the provider must follow, if any"),
         _f("Security Policy", "Provider security policy that applies"), DPA, PROVIDER_CLAIMS, CUSTOMER_CLAIMS),
    ),
    Document(
        "partnership-agreement", "Partnership Agreement",
        "Obligations and cooperation between two partnering companies.",
        "Partnership-Agreement.md", (Role("company", "Company"), Role("partner", "Partner")),
        (EFFECTIVE, _f("End Date", "When the partnership ends"),
         _f("Obligations", "What each party must do"),
         _f("Territory", "Geographic scope of the partnership"),
         _f("Payment Process", "How payments are made, if any"),
         _f("Payment Schedule", "When payments are made, if any"),
         _f("Brand Guidelines", "Brand usage rules, if any"),
         LAW, COURTS, CAP, INCREASED_CAP, INCREASED, UNLIMITED, WARRANTIES, DPA,
         _f("Company Covered Claims", "Claims the company will defend/indemnify"),
         _f("Partner Covered Claims", "Claims the partner will defend/indemnify")),
    ),
    Document(
        "business-associate-agreement", "Business Associate Agreement",
        "HIPAA agreement governing the handling of protected health information (PHI) by a business associate.",
        "BAA.md", (Role("provider", "Provider"), Role("company", "Company")),
        (_f("BAA Effective Date", "Date the BAA takes effect, written like 'December 13, 2026'", True),
         _f("Agreement", "Name of the underlying services agreement"),
         _f("Breach Notification Period", "Time to report a breach, e.g. '5 business days'"),
         _f("Limitations", "Limits on use or disclosure of PHI, if any")),
    ),
    Document(
        "software-license-agreement", "Software License Agreement",
        "Terms for licensing software to a customer during a subscription period.",
        "Software-License-Agreement.md", SERVICE_ROLES,
        (EFFECTIVE, SUBSCRIPTION, ORDER_DATE, NON_RENEWAL,
         _f("Permitted Uses", "What the customer may use the software for"),
         _f("License Limits", "Limits such as seats or devices"),
         _f("Payment Process", "How and when the customer pays"),
         _f("Deletion Procedure", "How software/data is deleted at the end"),
         _f("Warranty Period", "Length of the warranty, e.g. '90 days'"),
         WARRANTIES, LAW, COURTS, CAP, INCREASED_CAP, INCREASED, UNLIMITED, PROVIDER_CLAIMS, CUSTOMER_CLAIMS),
    ),
    Document(
        "pilot-agreement", "Pilot Agreement",
        "A customer's temporary evaluation of a product during a pilot period.",
        "Pilot-Agreement.md", SERVICE_ROLES,
        (EFFECTIVE, _f("Pilot Period", "Length of the pilot, e.g. '60 days'"),
         _f("Notice Address", "Address for legal notices"), LAW, COURTS, CAP),
    ),
    Document(
        "ai-addendum", "AI Addendum",
        "Addendum covering the use of AI services, inputs and outputs under an existing agreement.",
        "AI-Addendum.md", SERVICE_ROLES,
        (_f("Training Data", "Customer data the provider may use to train models, or 'None'"),
         _f("Training Purposes", "What the training data may be used for"),
         _f("Training Restrictions", "Restrictions on training use"),
         _f("Improvement Restrictions", "Restrictions on using data to improve the service")),
    ),
)

BY_SLUG = {d.slug: d for d in DOCUMENTS}
