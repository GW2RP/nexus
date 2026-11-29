"use client";

import { createContext } from "react";

import { TILE_URL } from "@/lib/map";

/** D'où viennent les tuiles de la carte. Sur le hub, du service du jeu ; dans
 *  l'activité Discord, de la correspondance `/tuiles` du portail : sa CSP
 *  refuse tout autre hôte, et une tuile refusée une première fois resterait
 *  cachée même une fois son adresse corrigée. */
export const TileUrlContext = createContext(TILE_URL);
