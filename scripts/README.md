# Scripts de test RPC API

## test-rpc-api.sh

Script de test interactif pour les 4 routes API RPC du système de panels.

### Prérequis

- `curl` installé
- `jq` installé (pour le formatage JSON)
- Serveur de développement lancé sur `http://localhost:3030`
- Accès à une base de données PostgreSQL

### Installation de jq (si nécessaire)

```bash
# macOS
brew install jq

# Ubuntu/Debian
sudo apt-get install jq

# Windows (via Chocolatey)
choco install jq
```

### Utilisation

```bash
# Lancer le serveur de développement
cd apps/agentik/db-dashboard
pnpm dev

# Dans un autre terminal
./scripts/test-rpc-api.sh
```

Le script vous demandera interactivement :

- Host PostgreSQL (default: localhost)
- Port PostgreSQL (default: 5432)
- Nom de la base de données
- Utilisateur PostgreSQL
- Mot de passe PostgreSQL

### Tests effectués

1. **List RPC Functions** - Liste toutes les fonctions `supadmin_panel_*`
2. **Create RPC Function** - Crée une fonction de test
3. **Verify RPC Function** - Vérifie que la fonction existe
4. **Delete RPC Function** - Supprime la fonction de test (optionnel)

### Exemple de sortie

```
==================================
Test des API Routes RPC
==================================

PostgreSQL Host (default: localhost):
PostgreSQL Port (default: 5432):
PostgreSQL Database: mydb
PostgreSQL User: postgres
PostgreSQL Password:

==================================
Test 1: List RPC Functions
==================================

Request:
{
  "credentials": {
    "host": "localhost",
    "port": 5432,
    "database": "mydb",
    "user": "postgres",
    "password": "***",
    "ssl": true
  }
}

Response:
{
  "functions": [
    {
      "name": "supadmin_panel_test",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}

✓ List functions OK
```

### Notes de sécurité

- Le mot de passe n'est jamais stocké
- Les connexions PostgreSQL sont temporaires et fermées immédiatement
- Timeout strict de 5s pour les connexions et 10s pour les requêtes
- Validation SQL stricte (whitelist)

### Dépannage

**Erreur "jq: command not found"**

```bash
# Installer jq (voir section Prérequis)
brew install jq
```

**Erreur "Connection refused"**

```bash
# Vérifier que le serveur dev est lancé
cd apps/agentik/db-dashboard
pnpm dev
```

**Erreur "Failed to connect to PostgreSQL"**

```bash
# Vérifier les credentials
# Vérifier que PostgreSQL est accessible
psql -h localhost -U postgres -d mydb
```

## Tests manuels avec curl

Si vous préférez tester manuellement :

### List Functions

```bash
curl -X POST http://localhost:3030/api/list-rpc-functions \
  -H "Content-Type: application/json" \
  -d '{
    "credentials": {
      "host": "localhost",
      "port": 5432,
      "database": "mydb",
      "user": "postgres",
      "password": "yourpassword",
      "ssl": true
    }
  }' | jq .
```

### Create Function

```bash
curl -X POST http://localhost:3030/api/create-rpc-function \
  -H "Content-Type: application/json" \
  -d '{
    "panelId": "test-panel",
    "query": "SELECT count(*) as total FROM users",
    "credentials": {
      "host": "localhost",
      "port": 5432,
      "database": "mydb",
      "user": "postgres",
      "password": "yourpassword",
      "ssl": true
    }
  }' | jq .
```

### Verify Function

```bash
curl -X POST http://localhost:3030/api/verify-rpc-function \
  -H "Content-Type: application/json" \
  -d '{
    "functionName": "supadmin_panel_test_panel",
    "credentials": {
      "host": "localhost",
      "port": 5432,
      "database": "mydb",
      "user": "postgres",
      "password": "yourpassword",
      "ssl": true
    }
  }' | jq .
```

### Delete Function

```bash
curl -X POST http://localhost:3030/api/delete-rpc-function \
  -H "Content-Type: application/json" \
  -d '{
    "functionName": "supadmin_panel_test_panel",
    "credentials": {
      "host": "localhost",
      "port": 5432,
      "database": "mydb",
      "user": "postgres",
      "password": "yourpassword",
      "ssl": true
    }
  }' | jq .
```
