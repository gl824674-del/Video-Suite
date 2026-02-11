import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";

const upload = multer({ dest: "uploads/" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Static serve uploads for now (Phase 1)
  // In production, use S3 or similar
  app.use("/uploads", express.static("uploads"));

  // Projects
  app.get(api.projects.list.path, async (req, res) => {
    const projects = await storage.getProjects();
    res.json(projects);
  });

  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  });

  app.patch(api.projects.update.path, async (req, res) => {
    try {
      const input = api.projects.update.input.parse(req.body);
      const project = await storage.updateProject(Number(req.params.id), input);
      res.json(project);
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({
              message: err.errors[0].message,
              field: err.errors[0].path.join('.'),
            });
          }
      throw err;
    }
  });

  app.delete(api.projects.delete.path, async (req, res) => {
    await storage.deleteProject(Number(req.params.id));
    res.status(204).send();
  });

  // Assets
  app.get(api.assets.list.path, async (req, res) => {
    const assets = await storage.getAssets(Number(req.params.id));
    res.json(assets);
  });

  app.post(api.assets.create.path, upload.single('file'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // In a real app, upload to blob storage and get URL
    // For now, serve locally
    const fileUrl = `/uploads/${req.file.filename}`;
    
    const asset = await storage.createAsset({
      projectId: Number(req.params.id),
      type: req.file.mimetype.startsWith('video') ? 'video' : 'image',
      url: fileUrl,
      filename: req.file.originalname
    });
    
    res.status(201).json(asset);
  });
  
  // AI Stub
  app.post(api.ai.generate.path, async (req, res) => {
    // Placeholder for "Magic Edit"
    // In future, call OpenAI here
    res.json({ 
        cuts: [
            { start: 0, end: 5, assetId: 1 }
        ]
    });
  });

  return httpServer;
}

// Seed function
async function seedDatabase() {
    const projects = await storage.getProjects();
    if (projects.length === 0) {
        await storage.createProject({
            name: "My First Video",
            width: 1080,
            height: 1920,
            data: { clips: [] }
        });
    }
}
