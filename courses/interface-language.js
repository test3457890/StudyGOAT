/* Preview translations for menus and settings. English stays the source text.
   Study content is never translated: answers must match their question bank. */
function installInterfaceLanguage(){
  const LANGS={es:0,fr:1,de:2,pt:3};
  const options={en:'English',es:'Español (preview)',fr:'Français (aperçu)',de:'Deutsch (Vorschau)',pt:'Português (prévia)'};
  // English | Spanish | French | German | Portuguese. Add a row to translate another label.
  const TABLE=`
Main menu|Menú principal|Menu principal|Hauptmenü|Menu principal
Menu|Menú|Menu|Menü|Menu
Topics|Temas|Sujets|Themen|Tópicos
Learn|Aprender|Apprendre|Lernen|Aprender
Videos|Videos|Vidéos|Videos|Vídeos
Coding teacher|Profesor de programación|Prof de programmation|Programmierlehrer|Professor de programação
Math tutor|Tutor de matemáticas|Tuteur de maths|Mathe-Tutor|Tutor de matemática
Study teacher|Tutor de estudio|Tuteur d’étude|Lernbegleiter|Tutor de estudo
Play|Jugar|Jouer|Spielen|Jogar
Add docs|Añadir documentos|Ajouter des documents|Dokumente hinzufügen|Adicionar documentos
Quiz Prep|Preparar examen|Préparer un quiz|Quizvorbereitung|Preparar prova
Mixed Quiz|Cuestionario mixto|Quiz mixte|Gemischtes Quiz|Quiz misto
Practice Test|Examen de práctica|Test d’entraînement|Übungstest|Teste prático
Mistakes|Errores|Erreurs|Fehler|Erros
Test Review|Revisión de examen|Révision de test|Testnachbereitung|Revisão de prova
Build exam|Crear examen|Créer un examen|Prüfung erstellen|Criar prova
Today|Hoy|Aujourd’hui|Heute|Hoje
Feedback|Comentarios|Commentaires|Feedback|Comentários
Breaks|Descansos|Pauses|Pausen|Pausas
Take a tour|Ver la guía|Visite guidée|Rundgang starten|Fazer o tour
Navigate|Navegar|Naviguer|Navigation|Navegar
Learn & create|Aprender y crear|Apprendre et créer|Lernen und erstellen|Aprender e criar
Practice & review|Practicar y repasar|S’exercer et réviser|Üben und wiederholen|Praticar e revisar
Plan & tools|Plan y herramientas|Plan et outils|Planung und Werkzeuge|Plano e ferramentas
Classes|Clases|Cours|Kurse|Aulas
Certifications|Certificaciones|Certifications|Zertifizierungen|Certificações
Government training prep|Preparación gubernamental|Préparation gouvernementale|Behördenschulungen|Preparação governamental
Driving Tests|Exámenes de conducir|Examens de conduite|Führerscheinprüfungen|Provas de direção
What are you studying?|¿Qué estás estudiando?|Qu’étudiez-vous ?|Was lernst du?|O que você está estudando?
Search all courses|Buscar en todos los cursos|Rechercher tous les cours|Alle Kurse durchsuchen|Buscar em todos os cursos
Search inside lessons, notes and questions|Buscar en lecciones, notas y preguntas|Chercher dans les leçons, notes et questions|Lektionen, Notizen und Fragen durchsuchen|Buscar em lições, notas e perguntas
Search inside this course|Buscar en este curso|Chercher dans ce cours|In diesem Kurs suchen|Buscar neste curso
Set up StudyGOAT (optional)|Configurar StudyGOAT (opcional)|Configurer StudyGOAT (facultatif)|StudyGOAT einrichten (optional)|Configurar o StudyGOAT (opcional)
Back to main menu|Volver al menú principal|Retour au menu principal|Zurück zum Hauptmenü|Voltar ao menu principal
Settings|Configuración|Paramètres|Einstellungen|Configurações
Close|Cerrar|Fermer|Schließen|Fechar
General|General|Général|Allgemein|Geral
Appearance|Apariencia|Apparence|Darstellung|Aparência
Accessibility|Accesibilidad|Accessibilité|Barrierefreiheit|Acessibilidade
Language|Idioma|Langue|Sprache|Idioma
Voice and audio|Voz y audio|Voix et audio|Stimme und Audio|Voz e áudio
AI providers|Proveedores de IA|Fournisseurs d’IA|KI-Anbieter|Provedores de IA
Local AI models|Modelos de IA locales|Modèles d’IA locaux|Lokale KI-Modelle|Modelos de IA locais
AI memory|Memoria de la IA|Mémoire de l’IA|KI-Gedächtnis|Memória da IA
Privacy and security|Privacidad y seguridad|Confidentialité et sécurité|Datenschutz und Sicherheit|Privacidade e segurança
Travel and performance|Viaje y rendimiento|Voyage et performances|Reisen und Leistung|Viagem e desempenho
Courses and storage|Cursos y almacenamiento|Cours et stockage|Kurse und Speicher|Cursos e armazenamento
Accounts and synchronization|Cuentas y sincronización|Comptes et synchronisation|Konten und Synchronisierung|Contas e sincronização
Backup and restore|Copia de seguridad y restauración|Sauvegarde et restauration|Sichern und Wiederherstellen|Backup e restauração
Updates and recovery|Actualizaciones y recuperación|Mises à jour et récupération|Updates und Wiederherstellung|Atualizações e recuperação
Advanced settings|Configuración avanzada|Paramètres avancés|Erweiterte Einstellungen|Configurações avançadas
Troubleshooting|Solución de problemas|Dépannage|Fehlerbehebung|Solução de problemas
Readability|Legibilidad|Lisibilité|Lesbarkeit|Legibilidade
Font|Fuente|Police|Schriftart|Fonte
Theme|Tema de color|Thème|Farbschema|Tema de cor
Text size|Tamaño del texto|Taille du texte|Textgröße|Tamanho do texto
Letter spacing|Espacio entre letras|Espacement des lettres|Buchstabenabstand|Espaço entre letras
Word spacing|Espacio entre palabras|Espacement des mots|Wortabstand|Espaço entre palavras
Line spacing|Espacio entre líneas|Interligne|Zeilenabstand|Espaço entre linhas
Paragraph spacing|Espacio entre párrafos|Espacement des paragraphes|Absatzabstand|Espaço entre parágrafos
Answer format|Formato de respuesta|Format de réponse|Antwortformat|Formato de resposta
Daily goal|Meta diaria|Objectif quotidien|Tagesziel|Meta diária
Questions per day|Preguntas por día|Questions par jour|Fragen pro Tag|Perguntas por dia
Feedback sounds|Sonidos de respuesta|Sons de réponse|Antworttöne|Sons de resposta
Voice and language|Voz e idioma|Voix et langue|Stimme und Sprache|Voz e idioma
Read-aloud language|Idioma de lectura en voz alta|Langue de lecture à voix haute|Vorlesesprache|Idioma da leitura em voz alta
Reading speed|Velocidad de lectura|Vitesse de lecture|Lesegeschwindigkeit|Velocidade de leitura
Voice|Voz|Voix|Stimme|Voz
Menus and settings|Menús y configuración|Menus et paramètres|Menüs und Einstellungen|Menus e configurações
Reduce motion and card flips|Reducir el movimiento|Réduire les animations|Bewegung reduzieren|Reduzir movimento
Reduce motion|Reducir el movimiento|Réduire les animations|Bewegung reduzieren|Reduzir movimento
Underline every link|Subrayar todos los enlaces|Souligner tous les liens|Alle Links unterstreichen|Sublinhar todos os links
Larger buttons and choices|Botones y opciones más grandes|Boutons et choix plus grands|Größere Schaltflächen und Antworten|Botões e opções maiores
Download full backup|Descargar copia completa|Télécharger la sauvegarde complète|Vollständige Sicherung herunterladen|Baixar backup completo
Restore full backup|Restaurar copia completa|Restaurer la sauvegarde complète|Vollständige Sicherung wiederherstellen|Restaurar backup completo
Run first-time setup|Abrir la configuración inicial|Lancer la configuration initiale|Ersteinrichtung starten|Abrir configuração inicial
Make it comfortable to read|Haz que sea cómodo de leer|Rendre la lecture confortable|Angenehm lesbar machen|Deixe a leitura confortável
Choose how much help you want from AI|Elige cuánta ayuda quieres de la IA|Choisissez l’aide de l’IA|KI-Unterstützung wählen|Escolha quanta ajuda você quer da IA
Keep your progress safe|Protege tu progreso|Protégez votre progression|Fortschritt sichern|Proteja seu progresso
Skip setup|Omitir configuración|Ignorer la configuration|Einrichtung überspringen|Pular configuração
Next|Siguiente|Suivant|Weiter|Próximo
Back|Atrás|Retour|Zurück|Voltar
Finish|Terminar|Terminer|Fertig|Concluir
Skip to study content|Ir al contenido de estudio|Aller au contenu d’étude|Zum Lerninhalt springen|Ir para o conteúdo de estudo`;
  const strings=new Map(TABLE.trim().split('\n').map(row=>{const [en,...rest]=row.split('|');return [en,rest];}));
  // Never touch questions, lessons, notes, chats, course names or anything typed.
  const CONTENT='#qc,#lc,.prompt,.choices,.notes,.viz,.fb,.tlog,.course,.topic,.search-hit,.memory-list,.reading-preview,pre,code,option,textarea,.crs,[translate=no]';
  const ROOTS=()=>[nav,settingsContent,document.getElementById('setupDialog'),document.querySelector('.skip-link'),...(['menu','home','search'].includes(screen)?[view]:[])].filter(Boolean);
  const originals=new Map();
  const current=()=>Object.hasOwn(LANGS,S.set?.uiLanguage)?S.set.uiLanguage:'en';
  let busy=false;
  function translate(text,index){
    const parts=/^([^\p{L}¿]*)([\s\S]*?)([\s→:✕]*)$/u.exec(text),row=parts&&strings.get(parts[2]);
    return row?parts[1]+row[index]+parts[3]:null;
  }
  function apply(){
    if(busy)return;busy=true;
    try{
      for(const [node,old] of originals){if(node.data===old.now){node.data=old.text;if(old.parent.lang===old.lang)old.parent.removeAttribute('lang');}}
      originals.clear();const lang=current();if(lang==='en')return;
      for(const root of ROOTS()){
        const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
        while((node=walker.nextNode())){
          if(!/\p{L}/u.test(node.data)||node.parentElement.closest(CONTENT))continue;
          const now=translate(node.data,LANGS[lang]);if(now===null)continue;
          originals.set(node,{text:node.data,now,parent:node.parentElement,lang});node.data=now;
          if(node.parentElement.childNodes.length===1)node.parentElement.lang=lang;
        }
      }
    }finally{busy=false;observer.takeRecords();}
  }
  let queued=false;
  const observer=new MutationObserver(()=>{if(current()==='en'||queued)return;queued=true;queueMicrotask(()=>{queued=false;apply();});});
  for(const root of [nav,view,settingsContent])observer.observe(root,{childList:true,subtree:true});
  window.interfaceLanguage={apply,options,strings};
  apply();
}
installInterfaceLanguage();
