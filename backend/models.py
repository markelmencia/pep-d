from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Enum, CheckConstraint, DateTime
from sqlalchemy.orm import relationship
from db.base import Base
import enum

class Difficulty(enum.Enum):
    easy = 1
    medium = 2
    hard = 3

class ExerciseTag(Base):
    __tablename__ = "exercise_tags"
    id = Column(Integer, primary_key=True, index=True)
    exercise_id = Column(Integer, ForeignKey("exercises.id"))
    tag_id = Column(Integer, ForeignKey("tags.id"))

class Completion(Base):
    __tablename__ = "completions"
    id = Column(Integer, primary_key=True, index=True)
    exercise_id = Column(Integer, ForeignKey("exercises.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(DateTime, nullable=False)
    exercise = relationship("Exercise", back_populates="completions")
    user = relationship("User", back_populates="completions")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    sub = Column(String, unique=True, index=True, nullable=False)
    is_admin = Column(Boolean, default=False)
    join_date = Column(DateTime, nullable=False)
    completions = relationship("Completion", back_populates="user")
    attempts = relationship("Attempt", back_populates="user")

    __table_args__ = (
        CheckConstraint("LENGTH(TRIM(username)) > 0", name='check_valid_username'),
    )

class Exercise(Base):
    __tablename__ = "exercises"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    desc = Column(String)
    language = Column(String)
    instructions = Column(String)
    examples = Column(String)
    tags = relationship("Tag", secondary=ExerciseTag.__table__, back_populates="exercises")
    difficulty = Column(Enum(Difficulty))
    code = Column(String)
    tests = relationship("Test", back_populates="exercise")
    completions = relationship("Completion", back_populates="exercise")

class Test(Base):
    __tablename__ = "tests"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String)
    expected_output = Column(String)
    exercise_id = Column(Integer, ForeignKey("exercises.id"))
    exercise = relationship("Exercise", back_populates="tests")

class Tag(Base):
    __tablename__ = "tags"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    exercises = relationship("Exercise", secondary=ExerciseTag.__table__, back_populates="tags")

class Attempt(Base):
    __tablename__ = "attempts"
    id = Column(Integer, primary_key=True, index=True)
    exercise_id = Column(Integer, ForeignKey("exercises.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    user = relationship("User", back_populates="attempts")
    code = Column(String)
    passes = Column(Boolean)
    date = Column(DateTime, nullable=False)

