// reflect-metadata DOIT être importé en premier — avant tout décorateur TypeDI
import "reflect-metadata";

import { Container } from "typedi";
import { ProjectController } from "./controllers/feed.controller";

// Instanciation explicite du graphe de dépendances via TypeDI
// Container.get résout automatiquement l'arbre d'injections :
//   ProjectController → ProjectService → ProjectRepository
export const projectController = Container.get(ProjectController);
