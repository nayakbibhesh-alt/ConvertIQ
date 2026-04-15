# Run backend in development
.PHONY: dev test format lint

dev:
	pip install -r requirements.txt
	uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Run tests
test:
	pytest -v

# Format code
format:
	black app/

# Lint code
lint:
	pylint app/
