
FROM python:3.11-slim

# Create application directory
WORKDIR /app

# Copy dependency file
COPY requirements.txt .

# Upgrade Python build tools to address known vulnerabilities
RUN python -m pip install --no-cache-dir --upgrade pip setuptools wheel

# Install application dependencies
RUN python -m pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY . .

# Create non-root user
RUN useradd --create-home --shell /usr/sbin/nologin appuser \
    && chown -R appuser:appuser /app

# Switch to non-root user
USER appuser

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
