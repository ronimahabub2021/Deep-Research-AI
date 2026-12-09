import datetime as dt
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker
from .config import DATABASE_URL
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {})
Session = sessionmaker(bind=engine)
Base = declarative_base()
_now = dt.datetime.utcnow
class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True); topic = Column(Text); status = Column(String(20), default="queued")
    stage = Column(String(40), default="queued"); error = Column(Text); created = Column(DateTime, default=_now)
class Task(Base):
    __tablename__ = "tasks"
    id = Column(Integer, primary_key=True); project_id = Column(Integer, ForeignKey("projects.id"), index=True)
    name = Column(String(40)); status = Column(String(20)); detail = Column(Text, default="")
class Source(Base):
    __tablename__ = "sources"
    id = Column(Integer, primary_key=True); project_id = Column(Integer, ForeignKey("projects.id"), index=True); n = Column(Integer)
    kind = Column(String(10)); title = Column(Text); authors = Column(Text); year = Column(String(8)); venue = Column(Text)
    url = Column(Text); doi = Column(String(200)); abstract = Column(Text); content = Column(Text)
class Finding(Base):
    __tablename__ = "findings"
    id = Column(Integer, primary_key=True); project_id = Column(Integer, ForeignKey("projects.id"), index=True)
    question = Column(Text); text = Column(Text); source_ns = Column(String(200))
class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True); project_id = Column(Integer, ForeignKey("projects.id"), index=True)
    body = Column(Text); created = Column(DateTime, default=_now)
