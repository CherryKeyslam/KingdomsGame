let zoomslider;

let buffer;

const width = 1000;
const height = 600;

const knightmove = [[2,1],[1,2],[-1,2],[2,-1],[1,-2],[-2,1],[-1,-2],[-2,-1]];
const colours = ['#00876c','#89bd73','#ffeb8a','#f59855','#d43d51'];

const numknights = 3;

function setup() {
    createCanvas(width, height);
    buffer = createGraphics(width,height);
    buffer.clear();

    zoomslider = createSlider(0.1,10);
    zoomslider.position(10,10);
    zoomslider.size(80);
}

let speed = 10;
let rounds = 0;
let loopunit = [0,1,0,1,0]; // step no., steps remaining in this direction, step direction, direction vector (x,y)
let positions = Array.from({ length: numknights }, () => [...[0,0]]);
let loopmovement = Array.from({ length: numknights }, () => [...loopunit]);
let size = 501; // size of game board (odd)
let middle = (size-1)/2;
let attackdictionary = Array.from({ length: size }, () =>
    Array.from({ length: size }, () =>
        Array(numknights).fill(false)
    )
); //who attacks and occupies what square

function draw() {
    let zoom = zoomslider.value();

    buffer.push();
    buffer.translate(width/2,height/2);
    buffer.scale(zoom,-zoom); // translate coordinate system to make it normal
    rounds+=speed;

    if(rounds<5000) {
        for(let multiple=0;multiple<speed;multiple++) {
            for(let turn=0;turn<numknights;turn++) {
                let found = false; // as long as we dont find a suitable place, keep moving
                let xpos; let ypos;
                while(!found) {
                    if(loopmovement[turn][1]>0) { // if theres steps left then MOVE
                        positions[turn][0] += loopmovement[turn][3]; //move according to the direction vector
                        positions[turn][1] += loopmovement[turn][4];
                        loopmovement[turn][1]--;

                        xpos = positions[turn][0];
                        ypos = positions[turn][1];

                        // check if occupied/attacked
                        let listatcell = attackdictionary[middle+xpos][middle+ypos]; // retrieve the attack dict for the current position

                        found = true;
                        for(let i=0;i<numknights;i++) {
                            if(i!= turn && listatcell[i]==true) {
                                found=false;
                                break;
                            }
                        } // if unavailable move on otherwise settle

                    } 
                    else { //if the step is over then TURN
                        loopmovement[turn][0]++; //+1 to step number
                        let stepnum = loopmovement[turn][0];
                        loopmovement[turn][1] = 1 + (stepnum - (stepnum%2))/2; // set the remaining number of steps in this direction;
                        let direction = loopmovement[turn][2];
                        loopmovement[turn][2] = (direction + 1)%4; //+1 to step direction 
                        let x;
                        let y;
                        switch(loopmovement[turn][2]) {
                            case 0:
                                x=1; y=0;
                                break;
                            case 1:
                                x=0;y=1;
                                break;
                            case 2:
                                x=-1;y=0;
                                break;
                            case 3:
                                x=0;y=-1;
                                break;
                        } //update direction vector according to direction
                        loopmovement[turn][3] = x;
                        loopmovement[turn][4] = y;
                    }
                }
                //update attack dictionary on settling
                attackdictionary[middle+xpos][middle+ypos][turn] = true; // occupied
                for(let i=0;i<knightmove.length;i++) { // attacking
                    attackdictionary[middle+xpos+knightmove[i][0]][middle+ypos+knightmove[i][1]][turn]=true;
                }
                buffer.fill(color(colours[turn]));
                buffer.noStroke();
                buffer.circle(positions[turn][0], positions[turn][1], 0.1*zoom);
            }
        }
    }

    buffer.pop();

    image(buffer,0,0);

}
