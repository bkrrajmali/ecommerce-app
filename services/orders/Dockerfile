FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
# Lets the service check that it is really talking to Amazon RDS
ADD --chmod=644 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem rds-ca.pem
COPY server.js db.sql ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
