from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.models import User, TrustedContact
from schemas.schemas import TrustedContactCreate, TrustedContactOut
from services.auth_service import get_current_user

router = APIRouter(prefix="/trusted-contacts", tags=["contacts"])


@router.get("", response_model=list[TrustedContactOut])
def list_contacts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(TrustedContact).filter(TrustedContact.user_id == current_user.id).all()


@router.post("", response_model=TrustedContactOut)
def add_contact(payload: TrustedContactCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if payload.is_primary:
        db.query(TrustedContact).filter(TrustedContact.user_id == current_user.id).update({"is_primary": False})

    contact = TrustedContact(
        user_id=current_user.id,
        name=payload.name,
        phone=payload.phone,
        relationship_label=payload.relationship_label,
        is_primary=payload.is_primary,
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@router.put("/{contact_id}", response_model=TrustedContactOut)
def update_contact(contact_id: str, payload: TrustedContactCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    contact = db.query(TrustedContact).filter(TrustedContact.id == contact_id, TrustedContact.user_id == current_user.id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")

    if payload.is_primary:
        db.query(TrustedContact).filter(TrustedContact.user_id == current_user.id).update({"is_primary": False})

    contact.name = payload.name
    contact.phone = payload.phone
    contact.relationship_label = payload.relationship_label
    contact.is_primary = payload.is_primary
    db.commit()
    db.refresh(contact)
    return contact


@router.delete("/{contact_id}")
def delete_contact(contact_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    contact = db.query(TrustedContact).filter(TrustedContact.id == contact_id, TrustedContact.user_id == current_user.id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(contact)
    db.commit()
    return {"message": "Contact deleted"}
