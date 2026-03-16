import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "SochiAI Realtor Server is running" });
  });

  // Mock endpoint for "publishing" to external platforms
  app.post("/api/publish", (req, res) => {
    const { propertyId, platforms } = req.body;
    console.log(`AI Agent publishing property ${propertyId} to: ${platforms.join(", ")}`);
    res.json({ success: true, message: "Listing submitted to external platforms" });
  });

  // Mock endpoint for market data
  app.get("/api/market-data", (req, res) => {
    const { district } = req.query;
    const mockData: Record<string, any> = {
      "Центральный": { avgPricePerM2: 350000, demandLevel: "High", trends: "Рост цен на вторичное жилье, дефицит новых лотов." },
      "Адлер": { avgPricePerM2: 280000, demandLevel: "Extreme", trends: "Высокий спрос на апартаменты у моря, активный сезон." },
      "Красная Поляна": { avgPricePerM2: 450000, demandLevel: "Medium", trends: "Стабильный спрос на премиальное жилье, рост аренды." },
      "Хоста": { avgPricePerM2: 220000, demandLevel: "Medium", trends: "Интерес к тихим зеленым зонам, потенциал роста." },
    };
    res.json(mockData[district as string] || mockData["Центральный"]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
