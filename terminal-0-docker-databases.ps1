# STEP 0: Start Docker Databases (MUST RUN FIRST!)
# Copy and paste this into PowerShell BEFORE starting other services

cd d:\projects\SIH
docker-compose up -d postgres redis mongodb

# Wait for databases to start (about 10-15 seconds)
# You can check status with:
# docker-compose ps
