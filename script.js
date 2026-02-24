const game = {
 deck : [],
 players : [],
 dealer : {hand:[]},
 gameOver : false,
 currentPlayerIndex: 0
};

function createDeck() {

    const suits = ["Hearts","Diamonds","Clubs","Spades"];
    const values = ["2","3","4","5","6","7","8","9","10","J","Q","K","A"];

    game.deck = []; //Resets deck if it is called again

    for (let suit of suits){
        for (let value of values){

            let card = { suit, value};
                    game.deck.push(card);
        }
    }

}

function shuffleDeck(){
    for (let i = game.deck.length - 1; i > 0; i --){

        //Generate random index from 0 to i
        let randomIndex = Math.floor(Math.random() * (i + 1));

        //swap deck[i] with deck[randomIndex]
        [game.deck[i], game.deck[randomIndex]] = [game.deck[randomIndex], game.deck[i]];
    }
}

function dealCard(hand){

    if (game.deck.length === 0){
        console.log("Deck is empty");
        return;
    }

     //Remove top card from deck
    let card = game.deck.pop();

    //Add card to given hand
    hand.push(card);

}

function calculateScore(hand){

    let total = 0;
    let aceCount = 0;

    for (let card of hand){

        if (card.value === "A"){
            total += 11;
            aceCount++;
        }
        else if (["K", "Q", "J"].includes(card.value)){
            total += 10;
        }
        else { 
            total += parseInt(card.value);
        }
    }
     // Adjust for Aces if hand busts
        while (total > 21 && aceCount > 0){
            total -= 10;
            aceCount--;
        }
        return total;
}

function startGame(){

    let player = game.players[0];

    if (player.hands[0].bet <= 0){
        console.log("Place a bet first.")
        return;
    }

    game.gameOver = false

    // Reset hands only
    player.hands = [
        { cards: [], bet: player.hands[0].bet }
    ];
    player.activeHandIndex = 0;

    game.dealer.hand = [];

    createDeck();
    shuffleDeck();

    //Deal initial cards
    dealCard(player.hands[0].cards);
    dealCard(player.hands[0].cards);
    
    dealCard(game.dealer.hand);
    dealCard(game.dealer.hand);

    console.log("Player:", [...player.hands[player.activeHandIndex].cards]);
    console.log("Player score:", calculateScore(player.hands[player.activeHandIndex].cards));

    console.log("Dealer:", [...game.dealer.hand]);
    console.log("Dealer Score:", calculateScore(game.dealer.hand));

    //Check for instant Blackjacks

    let playerBJ = isBlackjack(player.hands[player.activeHandIndex].cards);
    let dealerBJ = isBlackjack(game.dealer.hand);

    if (playerBJ || dealerBJ){

        let handObj = player.hands[0];
        let playerScore = calculateScore(handObj.cards);
        let dealerScore = calculateScore(game.dealer.hand);

        resolveHand(handObj, playerScore, dealerScore, true);

        game.gameOver = true;
    }

}

function hit(){

    if(game.gameOver){
        return;
    }

    let player = game.players[0];
    dealCard(player.hands[player.activeHandIndex].cards);


    let playerScore = calculateScore(player.hands[player.activeHandIndex].cards);

    console.log("Player hand:", player.hands[player.activeHandIndex].cards);
    console.log("Player score", playerScore);

    if(playerScore > 21){
        console.log("Hand busts");
        stand(); // Moves to next hand or dealer
        return;
    }

    if (playerScore === 21) {
        console.log("Hand has 21");
        stand();
        return;
    }
}

function stand(){

    let player = game.players[0];

    // Move to next hand if exist
    if (player.activeHandIndex < player.hands.length - 1){
        player.activeHandIndex++;
        console.log("Switching to next hand");
        return;
    }

    // All hands done, so dealer plays
    let dealerScore = calculateScore(game.dealer.hand);

    while (dealerScore < 17 || isSoft17(game.dealer.hand)){
        dealCard(game.dealer.hand);
        dealerScore = calculateScore(game.dealer.hand);
    }

    console.log ("Dealer final hand:", game.dealer.hand);
    
    // Resolve each hand seperately
    for (let handObj of player.hands){

        let playerScore = calculateScore(handObj.cards);

        resolveHand(handObj, playerScore,dealerScore)
    }

    game.gameOver = true;

}

function resolveHand(handObj, playerScore, dealerScore, naturalCheck = false){

    let player = game.players[0];
    let dealerBJ = isBlackjack(game.dealer.hand);
    let playerBJ = isBlackjack(handObj.cards);

    // Blackjack Check
    if (naturalCheck){

        if (playerBJ && dealerBJ){
            console.log("Both have Blackjack - Push");
            player.bankroll += handObj.bet;
        }
        else if (playerBJ){
            console.log("Blackjack! Player wins 3:2");
            player.bankroll += handObj.bet * 2.5;
        }
        else if (dealerBJ){
            console.log("Dealer has Blackjack - Dealer wins");
        }

        console.log("Updated bankroll:", player.bankroll);
        handObj.bet = 0;
        return;
    }

    // Round Resolution
    if (playerScore > 21){
        console.log("Dealer wins");
    }
    else if (dealerScore > 21 || playerScore > dealerScore){
        console.log("Player wins");
        player.bankroll += handObj.bet * 2;
    }
     else if(playerScore === dealerScore){
        console.log("Push");
        player.bankroll += handObj.bet;
    }
    else{
        console.log("Dealer wins");
    }

    console.log("Hand bet:", handObj.bet);
    console.log("Updated bankroll:", player.bankroll);

    handObj.bet = 0; //Clear bet after resolution
}

function isSoft17(hand){

    let total = 0;
    let aceCount= 0;

    for (let card of hand){

        if(card.value === "A"){
            total += 11;
            aceCount++;
        }
        else if (["K","Q","J"].includes(card.value)){
            total += 10;
        }
        else{
            total += parseInt(card.value);
        }
    }

    while (total > 21 && aceCount > 0){
        total -= 10;
        aceCount--;
    }
    
    return total === 17 && aceCount > 0;
}

function placeBet(amount){

    let player = game.players[0];
    let hand = player.hands[0];

        if (amount > player.bankroll){
            console.log("Not enough bankroll");
            return;
        }
        if (amount <=0){
            console.log("Invalid bet amount");
            return;
        }

        hand.bet = amount;
        player.bankroll -= amount;

        console.log("bet placed:", amount);
        console.log("Remaining bankroll:", player.bankroll);
    
}

function initializeGame(){

    game.players = [{
        hands: [
            { cards: [], bet: 0 }
        ], // array of hands (DoubleDown logic)
        bankroll: 1000,
        activeHandIndex: 0 // (Split Logic)
    }];

    game.dealer = {hand: []};

    game.gameOver = false;
    game.currentPlayerIndex = 0;

    console.log("Game initialized. bankroll:", game.players[0].bankroll);
}

function isBlackjack(hand){
    return hand.length === 2 && calculateScore(hand) === 21;
}

function doubleDown(){

    if (game.gameOver) return;

    let player = game.players[0];
    let hand = player.hands[player.activeHandIndex];

    // Ensure Player has 2 cards
    if (hand.cards.length !== 2){
        console.log("Double down only allowed on first two cards");
        return;
    }

    // Check bankroll for sufficient betting funds
    if (player.bankroll < hand.bet){
        console.log("Insufficient funds");
        return;
    }

    // Double the bet
    player.bankroll -= hand.bet;
    hand.bet *= 2;

    console.log("Double down - New bet:", hand.bet);

   dealCard(hand.cards);

    // Force stand after 1 card is dealt
    stand();
}

function split(){

    if(game.gameOver) return;

    let player = game.players[0];
    let handObj = player.hands[0];
    let cards = handObj.cards;

    //Check for exactly 2 cards
    if (cards.length !== 2){
        console.log("Split is only allowed on first 2 cards");
        return;
    }

    // Check that Cards have the same value
    if (cards[0].value !== cards[1].value){
        console.log("Cards must match to split");
        return;
    }

    // Check bankroll for required funds
    if (player.bankroll < handObj.bet){
        console.log("Insufficient funds");
        return;
    }

    // Deduct second bet
    player.bankroll -= handObj.bet;

    // Create 2 hands
    let hand1 = {
        cards : [cards[0]],
        bet: handObj.bet
    };

    let hand2 = {
        cards: [cards[1]],
        bet : handObj.bet
    };

    player.hands = [hand1, hand2];
    player.activeHandIndex = 0;

    // Deal 1 new card to each hand
    dealCard(hand1.cards);
    dealCard(hand2.cards);

    console.log("Hand 1:", hand1.cards);
    console.log("Hand 2:", hand2.cards);
}

initializeGame();
placeBet(100);
startGame();
hit();
stand();

