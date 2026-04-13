import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app import schemas, models
from app.database import get_db
from app.api.deps import get_current_admin, get_current_user

router = APIRouter()

N8N_WEBHOOK_URL_BILLS = "http://n8n:5678/webhook/chot-dien-nuoc"

@router.post("/calculate", response_model=schemas.UtilityBillResponse)
async def calculate_bill(
    bill: schemas.UtilityBillBase, 
    db: AsyncSession = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    new_bill = models.UtilityBill(**bill.model_dump())
    db.add(new_bill)
    await db.commit()
    await db.refresh(new_bill)

    room_res = await db.execute(select(models.Room).where(models.Room.id == new_bill.room_id))
    room = room_res.scalar_one_or_none()
    
    # Lookup tenant email via contract
    email = None
    if room:
        contract_res = await db.execute(
            select(models.Contract).where(models.Contract.room_id == room.id)
        )
        contract = contract_res.scalars().first()
        if contract:
            tenant_res = await db.execute(
                select(models.Tenant).where(models.Tenant.id == contract.tenant_id)
            )
            tenant = tenant_res.scalar_one_or_none()
            if tenant:
                user_res = await db.execute(
                    select(models.User).where(models.User.id == tenant.user_id)
                )
                user = user_res.scalar_one_or_none()
                if user:
                    email = user.email
    
    if room:
        payload = {
            "phong": room.ma_phong,
            "thangNam": new_bill.thang_nam,
            "tongTien": new_bill.tong_tien,
            "billId": new_bill.id,
            "email": email or "",
        }
        async with httpx.AsyncClient() as client:
            try:
                await client.post(N8N_WEBHOOK_URL_BILLS, json=payload)
            except Exception as e:
                print(f"Webhook failed: {e}")
                
    return new_bill

@router.get("/", response_model=list[schemas.UtilityBillResponse])
async def list_bills(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    # Admin can see all, Tenant can only see their room's bills.
    # To keep it simple, we just return all mapping if it's admin.
    if current_user.role == "admin":
        res = await db.execute(select(models.UtilityBill))
        return res.scalars().all()
    else:
        # Get tenant room
        tenant_res = await db.execute(select(models.Tenant).where(models.Tenant.user_id == current_user.id))
        tenant = tenant_res.scalar_one_or_none()
        if not tenant:
             return []
        contract_res = await db.execute(select(models.Contract).where(models.Contract.tenant_id == tenant.id))
        contract = contract_res.scalars().first()
        if not contract:
             return []

        res = await db.execute(select(models.UtilityBill).where(models.UtilityBill.room_id == contract.room_id))
        return res.scalars().all()
