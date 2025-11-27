# Backend - fambaGO  
  
Este diretório contém o backend (Node + TypeScript + Express) para o fambaGO. O objetivo é ter um backend funcional hoje para conectar ao frontend.  
  
Requisitos  
- Node 18+  
- Postgres  
  
Passos para rodar localmente (apenas UMA VEZ)  
1. Copie `backend/.env.example` para `backend/.env` e preencha os valores:  
   - DATABASE_URL  
   - JWT_ACCESS_SECRET e JWT_REFRESH_SECRET  
   - MAP_PROVIDER (MAPBOX ou GOOGLE)  
   - MAPBOX_API_KEY ou GOOGLE_MAPS_API_KEY  
   - RESET_ADMIN_PASSWORD  
2. No diretório `backend` execute:  
   - npm install  
   - npx prisma generate  
   - npx prisma migrate dev --name init  
   - npm run dev  
  
Endpoints principais  
- POST /auth/register { email, password, name }  
- POST /auth/login { email, password } -> { accessToken, refreshToken }  
- POST /auth/refresh { refreshToken } -> { accessToken }  
- POST /auth/logout { refreshToken }  
- POST /platforms { name } (auth)  
- POST /platforms/:id/reset { overrideSecret? } (auth)  
- POST /trips { platformId, riderName, originLat, originLng, destLat, destLng } (auth)  
- GET /trips/platform/:platformId (auth)  
- POST /trips/:id/start (auth)  
- POST /trips/:id/arrived (auth)  
- POST /trips/:id/finish (auth)  
- POST /trips/directions { origin: {lat,lng}, destination: {lat,lng} } (auth)  
  
APIs externas (coloque as chaves em backend/.env)  
- Map provider: Mapbox (MAPBOX_API_KEY) ou Google Maps (GOOGLE_MAPS_API_KEY)  
- Opcional: SendGrid, Twilio, Stripe  
  
Segurança e reset  
- O endpoint de reset bloqueia se existirem trips ENROUTE, a menos que envie overrideSecret === RESET_ADMIN_PASSWORD.  
- Nunca comite o arquivo .env com chaves reais.  
  
Observações  
- Se quiser que eu abra um Pull Request no branch backend/init agora, já criei o branch e estou com os arquivos prontos. Este commit contém o esqueleto funcional; após você preencher o .env e rodar a migração, o backend estará pronto para ser usado pelo frontend.  
