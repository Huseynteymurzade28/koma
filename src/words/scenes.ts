import type { Mood, TextKind } from '@/page/types';

// Short scripted moments: lines that answer each other, in reading order,
// so a page lettered from them reads like a conversation rather than a
// handful of unrelated lines. script.ts spreads them over the panels.
// Same lettering rules as the word bank: shouts in capitals, whispers in
// lower case, and short enough for a balloon (checked by `npm run words`).

export type Beat = { kind: TextKind; text: string };
export type Scene = Beat[];

const c = (text: string): Beat => ({ kind: 'caption', text });
const b = (text: string): Beat => ({ kind: 'bubble', text });
const s = (text: string): Beat => ({ kind: 'shout', text });
const w = (text: string): Beat => ({ kind: 'whisper', text });
const t = (text: string): Beat => ({ kind: 'thought', text });
const fx = (text: string): Beat => ({ kind: 'sfx', text });

export const SCENES: Record<Mood, Scene[]> = {
  action: [
    [c('The challenge came at noon.'), b('You. Me. Right now.'), b('You sure about that?'), fx('FWOOSH'), t('Fast...!')],
    [b('Is that your best move?'), s('NOT EVEN CLOSE!!'), fx('KRAKOOM!'), t('I can still stand.')],
    [w('three... two...'), s('NOW!!'), fx('ZOOOM'), b('Did we make it?!'), b('Barely.')],
    [c('Ten seconds left.'), t('One shot. Make it count.'), fx('SHING!'), b('...It\'s over.')],
    [b('Stay behind me.'), b('I can fight too, you know.'), b('Then keep up!'), fx('BLAM!')],
    [s('LOOK OUT!!'), fx('CRASH!'), b('That was too close.'), b('Thanks. I owe you one.')],
    [c('The rematch.'), b('I\'ve been training for this.'), b('So have I.'), fx('CLANG!'), t('They got stronger...')],
    [b('Last one to the top loses.'), b('You\'re on!'), fx('DADADADA'), s('WAIT FOR ME!!')],
    [t('My legs won\'t move...'), t('No. Get up!'), s('HAAAAA!!'), fx('THOOM')],
    [b('Give me the bag.'), b('Never.'), fx('YOINK!'), s('HEY, COME BACK!!'), c('The chase was on.')],
    [c('The final lap.'), b('You\'re not getting past me.'), fx('VRRRM'), b('Watch me.')],
    [w('they\'re right outside.'), w('on my signal.'), fx('SLAM!'), s('GO GO GO!!')],
  ],
  drama: [
    [c('It had been three years.'), b('You came back.'), b('I said I would.'), t('Why does it still hurt?')],
    [b('Were you ever going to tell me?'), b('I wanted to. Every day.'), b('Then why didn\'t you?'), fx('...')],
    [c('The last train was leaving.'), s('WAIT!!'), b('Don\'t go. Please.'), b('I have to.')],
    [b('Do you remember this place?'), b('How could I forget?'), t('This is where it all began.')],
    [w('i\'m sorry...'), b('Don\'t be. It wasn\'t your fault.'), b('Then whose was it?'), fx('DRIP... DRIP')],
    [c('The letter was short.'), t('Just three words.'), t('Three words, years too late.')],
    [b('I kept my promise.'), b('I know. I saw.'), w('thank you...'), c('And the rain stopped.')],
    [b('You\'ve changed.'), b('So have you.'), b('Is that a bad thing?'), t('I didn\'t know anymore.')],
    [s('YOU LIED TO ME!!'), b('I did it to protect you.'), b('I didn\'t need protecting.'), fx('SLAM')],
    [c('The hospital was quiet.'), w('can you hear me?'), fx('BA-DUMP'), t('Please... wake up.')],
    [b('Let\'s meet here again.'), b('In ten years?'), b('In ten years.'), c('Neither of us forgot.')],
    [t('I should say something.'), t('Anything.'), b('...Take care of yourself.'), c('And that was all.')],
  ],
  calm: [
    [c('Sunday morning.'), b('Coffee?'), b('Please. Lots of it.'), fx('SIP'), t('Perfect.')],
    [b('Let\'s take the long way.'), b('We\'ll be late.'), b('Who cares?'), c('Nobody did.')],
    [c('The cat had found the sun again.'), fx('PURR'), t('Must be nice.')],
    [b('I baked too much bread.'), b('That\'s not a problem.'), fx('NOM NOM'), b('Okay, it\'s a little bit of a problem.')],
    [c('Rain on the window.'), w('listen...'), fx('PITTER PAT'), t('I could stay like this all day.')],
    [b('What are we doing today?'), b('Absolutely nothing.'), b('Sounds perfect.')],
    [c('The market opened at eight.'), b('These look good.'), b('Get two. One for later.'), fx('CRUNCH')],
    [b('Look. The first snow.'), b('Already?'), t('Winter, then.'), c('The year was almost done.')],
    [t('Just one more chapter.'), fx('YAWN'), t('...Okay. Two more.'), c('It was past midnight.')],
    [b('Thanks for coming with me.'), b('Thanks for asking.'), c('The sun was going down.')],
    [c('The kettle was on.'), b('Green or black?'), b('Surprise me.'), fx('CLINK')],
    [b('Remember when we found this place?'), b('You got us lost.'), b('Best wrong turn ever.')],
  ],
  comedy: [
    [c('It started with one snack.'), b('Who ate my pudding?'), t('Act natural...'), b('The cat did it.'), fx('MEOW?')],
    [b('I have a plan.'), b('Is it a good plan?'), b('...It\'s a plan.'), c('It was not a good plan.')],
    [b('Watch this.'), fx('SPLAT!'), b('I meant to do that.'), t('Nobody saw. Nobody saw.')],
    [b('How hard can it be?'), c('Two hours later.'), s('WHY IS IT SMOKING?!'), fx('FWOOMP')],
    [b('Did you read the instructions?'), b('I skimmed them.'), fx('BOING!'), b('Okay, I didn\'t.')],
    [w('is it still looking at us?'), w('don\'t move.'), fx('HONK!'), s('RUUUN!!')],
    [c('Monday, 7:02 a.m.'), t('Five more minutes.'), c('Monday, 8:47 a.m.'), s('I\'M SO LATE!!')],
    [b('I\'m on a diet.'), b('Want some cake?'), b('...A small piece.'), fx('NOM NOM NOM')],
    [b('That\'s my seat.'), b('I don\'t see your name on it.'), fx('PLOP'), b('Now you do.')],
    [t('Say something cool.'), b('Hey. Nice... weather.'), t('Abort. ABORT.')],
    [b('Don\'t press the red button.'), fx('CLICK'), b('...I said don\'t.'), fx('BWEEEP')],
    [c('The diet lasted four hours.'), b('It\'s a cheat day.'), b('It\'s Tuesday.'), b('A cheat Tuesday.')],
  ],
  romance: [
    [c('It was raining again.'), b('Do you... want to share?'), t('Same umbrella...?!'), fx('DOKI DOKI')],
    [b('You remembered my birthday?'), b('Of course I did.'), t('My face is so red right now.')],
    [b('Can I sit here?'), b('Sure.'), t('Why am I so nervous?'), fx('BA-DUMP')],
    [c('Summer festival night.'), b('Look, fireworks!'), t('I\'m not looking at the fireworks.'), fx('FWOOSH')],
    [b('There\'s something I need to say.'), b('Me too.'), b('You first.'), b('No, you first!')],
    [w('your hands are cold.'), b('Here. Take my scarf.'), t('It smells like them...')],
    [b('I\'ll walk you home.'), b('It\'s the other way for you.'), b('I know.')],
    [c('A note was in my locker.'), t('Who...?'), c('"Meet me on the roof."'), fx('THUMP THUMP')],
    [b('Why are you always staring?'), b('I\'m not!'), b('You\'re doing it right now.'), fx('BLUSH')],
    [s('I LIKE YOU!!'), fx('...'), b('...Say that again.'), w('i like you.')],
    [b('Same time tomorrow?'), b('It\'s a date.'), t('Did I just say date?!')],
    [c('The first snow, together.'), b('Make a wish.'), t('I think it already came true.')],
  ],
  spooky: [
    [c('The house had been empty for years.'), b('Hello? Anyone here?'), fx('CREEEAK'), w('the door just opened...')],
    [b('Did you lock the back door?'), b('Yes. Why?'), fx('KNOCK... KNOCK'), t('Then who is that?')],
    [c('The phone rang at 3 a.m.'), b('Hello?'), w('...i\'m right behind you.'), fx('CLICK.')],
    [b('There were five of us, right?'), b('Yeah. Why?'), t('Then who is the sixth?')],
    [b('That mirror is new.'), b('We don\'t own a mirror.'), fx('ZZZT'), s('DON\'T LOOK!!')],
    [w('do you hear that?'), fx('SCRITCH'), w('it\'s in the walls.'), t('Don\'t scream.')],
    [c('The lights went out.'), b('Stay close.'), fx('THUMP...'), s('RUN!!')],
    [b('Whose diary is this?'), t('It has my name in it.'), c('The last entry was dated tomorrow.')],
    [b('Why is the music box playing?'), b('I didn\'t wind it.'), fx('TING... TING...'), t('Neither did I.')],
    [c('The last bus never came.'), b('Let\'s just walk.'), fx('TAP... TAP...'), w('someone\'s following us.')],
    [b('Your reflection just blinked.'), b('That\'s not funny.'), t('I wasn\'t joking.')],
    [c('Room 13 was always locked.'), fx('CLICK'), b('...Not anymore.'), fx('CREEEAK')],
  ],
};
