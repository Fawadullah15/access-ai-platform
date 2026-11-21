import uuid
from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.models.opportunity import Opportunity
from app.models.profile import Profile
from app.services.opportunity_service import OpportunityService
from app.services.eligibility import DeterministicEligibilityEngine, EligibilityStatus


class AssistantService:
    @classmethod
    async def process_chat(
        cls,
        session: AsyncSession,
        user_message: str,
        user_id: Optional[uuid.UUID] = None,
        language: str = "en",
        current_opportunity_id: Optional[uuid.UUID] = None
    ) -> Dict[str, Any]:
        """
        Grounded assistant query handler.
        Uses verified database records and deterministic eligibility output.
        Zero hallucinations.
        """
        clean_msg = user_message.strip()
        low_msg = clean_msg.lower()

        # Load user profile if authenticated
        profile_dict = {}
        if user_id:
            prof = (await session.execute(select(Profile).where(Profile.user_id == user_id))).scalar_one_or_none()
            if prof:
                profile_dict = {
                    "full_name": prof.full_name,
                    "education_level": prof.education_level,
                    "field_of_study": prof.field_of_study,
                    "province": prof.province,
                    "cgpa": float(prof.cgpa) if prof.cgpa is not None else None,
                    "monthly_household_income": prof.monthly_household_income,
                    "skills": prof.skills or []
                }

        # 1. Check if user is asking about a specific opportunity
        target_opp: Optional[Opportunity] = None
        if current_opportunity_id:
            target_opp = await OpportunityService.get_by_id(session, current_opportunity_id)

        # 2. Check if asking about eligibility
        if ("eligible" in low_msg or "qualify" in low_msg or "apply" in low_msg) and target_opp:
            rules_list = [
                {
                    "rule_type": r.rule_type,
                    "rule_value": r.rule_value,
                    "verbatim_quote": r.verbatim_quote,
                    "is_mandatory": r.is_mandatory
                }
                for r in target_opp.rules
            ]
            opp_dict = {
                "id": str(target_opp.id),
                "title": target_opp.title,
                "application_deadline": target_opp.application_deadline.isoformat(),
                "rules_version": target_opp.rules_version
            }
            report = DeterministicEligibilityEngine.evaluate(profile_dict, opp_dict, rules_list)
            
            if language == "ur":
                reply = (
                    f"**{target_opp.title}** کے لیے اہلیت کا جائزہ:\n\n"
                    f"صورتحال: **{report.status.value.upper()}**\n\n"
                    f"{report.summary}\n\n"
                )
                if report.missing_information:
                    reply += f"ضروری معلومات درکار ہیں: {', '.join(report.missing_information)}۔"
            elif language == "ps":
                reply = (
                    f"د **{target_opp.title}** لپاره د وړتیا ارزونه:\n\n"
                    f"حالت: **{report.status.value.upper()}**\n\n"
                    f"{report.summary}\n\n"
                )
                if report.missing_information:
                    reply += f"اړین معلومات: {', '.join(report.missing_information)}."
            else:
                reply = (
                    f"Here is the eligibility evaluation for **{target_opp.title}**:\n\n"
                    f"**Status: {report.status.value.upper().replace('_', ' ')}**\n\n"
                    f"{report.summary}\n\n"
                )
                if report.missing_information:
                    reply += f"Missing profile details to complete check: **{', '.join(report.missing_information)}**.\n\n"
                if report.reasons:
                    reply += "**Breakdown:**\n" + "\n".join([f"- {r}" for r in report.reasons[:4]])

            return {
                "reply": reply,
                "grounded_records": [{"id": str(target_opp.id), "title": target_opp.title}],
                "eligibility_report": report.model_dump(),
                "provider": settings.AI_PROVIDER
            }

        # 3. Search verified opportunities for recommendations
        search_cat = None
        for cat in ["scholarship", "internship", "job", "training"]:
            if cat in low_msg:
                search_cat = cat
                break

        opps, total, _ = await OpportunityService.search(
            session=session,
            query=clean_msg if len(clean_msg.split()) <= 4 else None,
            category=search_cat,
            page_size=3
        )

        if opps:
            records_summary = "\n".join([
                f"- **{o.title}** ({o.organization}) — Deadline: {o.application_deadline.isoformat()} [View Details](/details?id={o.id})"
                for o in opps
            ])
            if language == "ur":
                reply = f"ہم نے آپ کے سوال کے مطابق تصدیق شدہ مواقع تلاش کیے ہیں:\n\n{records_summary}\n\nکیا آپ ان میں سے کسی مخصوص موقع کی اہلیت جانچنا چاہتے ہیں؟"
            elif language == "ps":
                reply = f"موږ ستاسو لپاره تصدیق شوي فرصتونه وموندل:\n\n{records_summary}\n\nایا غواړئ د دې څخه کوم یو په اړه نور معلومات ترلاسه کړئ؟"
            else:
                reply = f"I found the following verified opportunities in the AccessAI database matching your request:\n\n{records_summary}\n\nWould you like me to run an eligibility check for any of these?"
            
            grounded = [{"id": str(o.id), "title": o.title, "deadline": o.application_deadline.isoformat()} for o in opps]
        else:
            if language == "ur":
                reply = "معاف کیجیے گا، مجھے آپ کے مخصوص سوال سے ملتا جلتا کوئی فعال تصدیق شدہ موقع نہیں ملا۔ برائے مہربانی مختلف الفاظ استعمال کر کے تلاش کریں۔"
            elif language == "ps":
                reply = "بښنه غواړم، ستاسو د پوښتنې سره سم تصدیق شوی فرصت ونه موندل شو. مهرباني وکړئ نور کلیدي کلمې وکاروئ."
            else:
                reply = "I could not find an active verified opportunity matching those exact terms in our catalog. Try searching with broader keywords like 'scholarships in Punjab' or 'IT internships'."
            grounded = []

        return {
            "reply": reply,
            "grounded_records": grounded,
            "provider": settings.AI_PROVIDER
        }
