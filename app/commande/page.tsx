"use client";

import React, { useState, useCallback, useEffect } from 'react';
import { Play, RotateCcw, Info, ChefHat, Clock, CheckCircle, AlertCircle, Package, Utensils, Pause } from 'lucide-react';

const PetriNetRestaurant = () => {
  // État initial du réseau de Petri
  const initialState = {
    places: {
      commandeRecue: 2,
      cuisinierLibre: 1,
      ingredientsDisponibles: 3,
      commandeEnCours: 0,
      platPret: 0,
      commandeLivree: 0
    },
    transitions: {
      commencerPreparation: { enabled: false, fired: 0 },
      finirPreparation: { enabled: false, fired: 0 },
      livrerCommande: { enabled: false, fired: 0 }
    }
  };

  const [state, setState] = useState(initialState);
  const [history, setHistory] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(1000);

  // Vérifier quelles transitions sont activées
  const checkEnabledTransitions = useCallback((currentState) => {
    const newState = { ...currentState };
    
    // Transition "Commencer préparation" : nécessite commande + cuisinier + ingrédients
    newState.transitions.commencerPreparation.enabled = 
      currentState.places.commandeRecue > 0 && 
      currentState.places.cuisinierLibre > 0 && 
      currentState.places.ingredientsDisponibles > 0;
    
    // Transition "Finir préparation" : nécessite commande en cours
    newState.transitions.finirPreparation.enabled = 
      currentState.places.commandeEnCours > 0;
    
    // Transition "Livrer commande" : nécessite plat prêt
    newState.transitions.livrerCommande.enabled = 
      currentState.places.platPret > 0;
    
    return newState;
  }, []);

  // Tirer une transition
  const fireTransition = useCallback((transitionName) => {
    setState(prevState => {
      const newState = { ...prevState };
      
      switch(transitionName) {
        case 'commencerPreparation':
          if (newState.transitions.commencerPreparation.enabled) {
            newState.places.commandeRecue--;
            newState.places.cuisinierLibre--;
            newState.places.ingredientsDisponibles--;
            newState.places.commandeEnCours++;
            newState.transitions.commencerPreparation.fired++;
            
            setHistory(prev => [...prev, {
              action: 'Commencer préparation',
              description: 'Une commande a été prise en charge par le cuisinier',
              timestamp: new Date().toLocaleTimeString()
            }]);
          }
          break;
          
        case 'finirPreparation':
          if (newState.transitions.finirPreparation.enabled) {
            newState.places.commandeEnCours--;
            newState.places.cuisinierLibre++;
            newState.places.platPret++;
            newState.transitions.finirPreparation.fired++;
            
            setHistory(prev => [...prev, {
              action: 'Finir préparation',
              description: 'Le plat a été préparé et le cuisinier est à nouveau libre',
              timestamp: new Date().toLocaleTimeString()
            }]);
          }
          break;
          
        case 'livrerCommande':
          if (newState.transitions.livrerCommande.enabled) {
            newState.places.platPret--;
            newState.places.commandeLivree++;
            newState.transitions.livrerCommande.fired++;
            
            setHistory(prev => [...prev, {
              action: 'Livrer commande',
              description: 'Le plat a été livré au client',
              timestamp: new Date().toLocaleTimeString()
            }]);
          }
          break;
      }
      
      return checkEnabledTransitions(newState);
    });
  }, [checkEnabledTransitions]);

  // Réinitialiser le réseau
  const resetNetwork = useCallback(() => {
    setState(checkEnabledTransitions(initialState));
    setHistory([]);
    setIsSimulating(false);
  }, [checkEnabledTransitions, initialState]);

  // Simulation automatique améliorée
  const toggleSimulation = useCallback(() => {
    setIsSimulating(prev => !prev);
  }, []);

  // Ajouter des commandes
  const addCommande = useCallback(() => {
    setState(prevState => {
      const newState = { ...prevState };
      newState.places.commandeRecue++;
      setHistory(prev => [...prev, {
        action: 'Nouvelle commande',
        description: 'Une nouvelle commande a été reçue',
        timestamp: new Date().toLocaleTimeString()
      }]);
      return checkEnabledTransitions(newState);
    });
  }, [checkEnabledTransitions]);

  // Ajouter des ingrédients
  const addIngredients = useCallback(() => {
    setState(prevState => {
      const newState = { ...prevState };
      newState.places.ingredientsDisponibles += 2;
      setHistory(prev => [...prev, {
        action: 'Réapprovisionnement',
        description: 'Stock d\'ingrédients réapprovisionné',
        timestamp: new Date().toLocaleTimeString()
      }]);
      return checkEnabledTransitions(newState);
    });
  }, [checkEnabledTransitions]);

  // Effet pour la simulation automatique
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setState(prevState => {
        const enabledTransitions = Object.entries(prevState.transitions)
          .filter(([_, trans]) => trans.enabled)
          .map(([name, _]) => name);
        
        if (enabledTransitions.length === 0) {
          setIsSimulating(false);
          return prevState;
        }
        
        const randomTransition = enabledTransitions[Math.floor(Math.random() * enabledTransitions.length)];
        
        // Utiliser setTimeout pour éviter les appels directs dans setState
        setTimeout(() => fireTransition(randomTransition), 0);
        
        return prevState;
      });
    }, simulationSpeed);

    return () => clearInterval(interval);
  }, [isSimulating, simulationSpeed, fireTransition]);

  // Initialiser l'état au montage
  useEffect(() => {
    setState(prevState => checkEnabledTransitions(prevState));
  }, [checkEnabledTransitions]);

  const PlaceComponent = ({ name, tokens, icon: Icon, color, description }) => (
    <div className={`p-4 rounded-lg border-2 ${color} bg-white shadow-md hover:shadow-lg transition-shadow`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon size={20} className="text-gray-600" />
        <span className="font-medium text-sm">{name}</span>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: Math.min(tokens, 10) }, (_, i) => (
            <div key={i} className="w-3 h-3 bg-red-500 rounded-full"></div>
          ))}
          {tokens > 10 && <span className="text-xs text-gray-500">+{tokens - 10}</span>}
        </div>
        <span className="ml-2 text-xl font-bold text-gray-800">{tokens}</span>
      </div>
      <p className="text-xs text-gray-500">{description}</p>
    </div>
  );

  const TransitionComponent = ({ name, enabled, fired, onClick, description }) => (
    <div className="space-y-2">
      <button
        onClick={onClick}
        disabled={!enabled}
        className={`w-full p-3 rounded-lg border-2 transition-all ${
          enabled 
            ? 'bg-green-100 border-green-400 hover:bg-green-200 cursor-pointer shadow-md hover:shadow-lg' 
            : 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-60'
        }`}
      >
        <div className="text-sm font-medium">{name}</div>
        <div className="text-xs text-gray-600">Exécutée: {fired} fois</div>
      </button>
      <p className="text-xs text-gray-500 px-2">{description}</p>
    </div>
  );

  const places = [
    { 
      key: 'commandeRecue', 
      name: 'Commandes reçues', 
      icon: AlertCircle, 
      color: 'border-orange-400',
      description: 'Commandes en attente de traitement'
    },
    { 
      key: 'cuisinierLibre', 
      name: 'Cuisinier libre', 
      icon: ChefHat, 
      color: 'border-green-400',
      description: 'Personnel disponible pour cuisiner'
    },
    { 
      key: 'ingredientsDisponibles', 
      name: 'Ingrédients disponibles', 
      icon: Package, 
      color: 'border-purple-400',
      description: 'Stock de matières premières'
    },
    { 
      key: 'commandeEnCours', 
      name: 'Commandes en cours', 
      icon: Clock, 
      color: 'border-yellow-400',
      description: 'Plats en cours de préparation'
    },
    { 
      key: 'platPret', 
      name: 'Plats prêts', 
      icon: Utensils, 
      color: 'border-blue-400',
      description: 'Plats terminés prêts à servir'
    },
    { 
      key: 'commandeLivree', 
      name: 'Commandes livrées', 
      icon: CheckCircle, 
      color: 'border-green-600',
      description: 'Commandes servies aux clients'
    }
  ];

  const transitions = [
    {
      key: 'commencerPreparation',
      name: 'Commencer préparation',
      description: 'Prendre une commande en charge (besoin: commande + cuisinier + ingrédients)'
    },
    {
      key: 'finirPreparation',
      name: 'Finir préparation',
      description: 'Terminer la cuisson d\'un plat'
    },
    {
      key: 'livrerCommande',
      name: 'Livrer commande',
      description: 'Servir un plat prêt au client'
    }
  ];

  const totalProcessed = state.places.commandeLivree;
  const totalInProgress = state.places.commandeEnCours + state.places.platPret;

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h1 className="text-4xl font-bold text-center mb-4 text-blue-800">
          🍽️ Réseau de Petri - Système de Restaurant
        </h1>
        
        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-600">{totalProcessed}</div>
            <div className="text-sm text-gray-600">Commandes traitées</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-yellow-600">{totalInProgress}</div>
            <div className="text-sm text-gray-600">En cours de traitement</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600">
              {Object.values(state.transitions).reduce((sum, t) => sum + t.fired, 0)}
            </div>
            <div className="text-sm text-gray-600">Actions totales</div>
          </div>
        </div>

        {/* Explication */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center gap-2 text-blue-700 font-medium mb-2 hover:text-blue-800 transition-colors"
          >
            <Info size={20} />
            {showExplanation ? 'Masquer' : 'Comprendre'} l'exercice
          </button>
          
          {showExplanation && (
            <div className="text-sm text-gray-700 space-y-3">
              <p><strong>Objectif :</strong> Modéliser le processus de traitement des commandes dans un restaurant avec un réseau de Petri.</p>
              <div>
                <p><strong>Principe :</strong> Les jetons (points rouges) représentent les ressources. Les transitions ne peuvent s'exécuter que si toutes les conditions sont remplies.</p>
              </div>
              <div>
                <p><strong>Règles d'exécution :</strong></p>
                <ul className="list-disc ml-6 space-y-1">
                  <li>Une transition est activée si toutes ses places d'entrée contiennent au moins un jeton</li>
                  <li>L'exécution d'une transition consomme un jeton de chaque place d'entrée</li>
                  <li>L'exécution produit un jeton dans chaque place de sortie</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Places (États) */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Places (États du système)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {places.map(place => (
              <PlaceComponent
                key={place.key}
                name={place.name}
                tokens={state.places[place.key]}
                icon={place.icon}
                color={place.color}
                description={place.description}
              />
            ))}
          </div>
        </div>

        {/* Transitions (Actions) */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Transitions (Actions possibles)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {transitions.map(transition => (
              <TransitionComponent
                key={transition.key}
                name={transition.name}
                enabled={state.transitions[transition.key].enabled}
                fired={state.transitions[transition.key].fired}
                onClick={() => fireTransition(transition.key)}
                description={transition.description}
              />
            ))}
          </div>
        </div>

        {/* Contrôles */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-wrap gap-4">
            <button
              onClick={toggleSimulation}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isSimulating 
                  ? 'bg-red-600 hover:bg-red-700 text-white' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isSimulating ? <Pause size={20} /> : <Play size={20} />}
              {isSimulating ? 'Arrêter simulation' : 'Simulation automatique'}
            </button>
            
            <button
              onClick={resetNetwork}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <RotateCcw size={20} />
              Réinitialiser
            </button>

            <button
              onClick={addCommande}
              className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              <AlertCircle size={20} />
              Ajouter commande
            </button>

            <button
              onClick={addIngredients}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Package size={20} />
              Réapprovisionner
            </button>
          </div>

          {/* Contrôle vitesse simulation */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium">Vitesse de simulation:</label>
            <input
              type="range"
              min="200"
              max="2000"
              step="100"
              value={simulationSpeed}
              onChange={(e) => setSimulationSpeed(Number(e.target.value))}
              className="w-32"
            />
            <span className="text-sm text-gray-600">{simulationSpeed}ms</span>
          </div>
        </div>

        {/* Historique */}
        {history.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-3 text-gray-800">Historique des actions</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {history.slice(-10).reverse().map((entry, index) => (
                <div key={index} className="text-sm p-3 bg-white rounded border shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium text-blue-600">{entry.action}</span>
                      <div className="text-gray-600 mt-1">{entry.description}</div>
                    </div>
                    <span className="text-xs text-gray-400">{entry.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Questions d'analyse */}
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <h3 className="font-semibold mb-3 text-gray-800">Questions d'analyse :</h3>
          <ol className="list-decimal ml-6 space-y-2 text-sm">
            <li>Que se passe-t-il si le cuisinier n'est pas libre ? <span className="text-gray-600">(La transition "Commencer préparation" est désactivée)</span></li>
            <li>Comment le système gère-t-il le manque d'ingrédients ? <span className="text-gray-600">(Blocage des nouvelles préparations)</span></li>
            <li>Quelles sont les conditions pour qu'une transition soit activée ? <span className="text-gray-600">(Présence de jetons dans toutes les places d'entrée)</span></li>
            <li>Comment optimiser le flux de commandes ? <span className="text-gray-600">(Équilibrer les ressources et identifier les goulots d'étranglement)</span></li>
            <li>Que représente un jeton dans ce modèle ? <span className="text-gray-600">(Une unité de ressource ou d'état)</span></li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default PetriNetRestaurant;