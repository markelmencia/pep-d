FROM python:3.14

WORKDIR /backend

COPY ../backend/requirements.txt ./requirements.txt

RUN pip install --no-cache-dir --upgrade -r requirements.txt

COPY ../backend/ .
COPY ../exercises/ ../exercises/

CMD ["fastapi", "run", "main.py", "--port", "8000"]

# If running behind a proxy like Nginx or Traefik add --proxy-headers
# CMD ["fastapi", "run", "main.py", "--port", "80", "--proxy-headers"]