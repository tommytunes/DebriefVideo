import { useVideo } from '../../contexts/VideoContext';

const NotesPane = ({absoluteTime}) => {
    const { state, dispatch } = useVideo();
    const activeNote = state.notes.find(n => n.start <= absoluteTime && absoluteTime < (n.end ?? Infinity));
    return (
        <div className='flex flex-col h-full gap-2 p-2'>
            <div className='flex flex-row gap-2'>
                <button className="btn btn-primary" onClick={() => dispatch({type:'ADD_NOTE', payload: absoluteTime})}>Start Note</button>
                <button className="btn btn-primary" onClick={() => dispatch({type:'END_NOTE', payload: {time: absoluteTime, id: activeNote?.id}})}>End Note</button>
                <button className="btn btn-warning" onClick={() => dispatch({type:'DELETE_NOTE', payload: activeNote?.id})}>Delete Note</button>
            </div>
            <textarea
            className="textarea textarea-bordered w-full flex-1"
            placeholder={activeNote ? 'Write a note…' : 'Press New Note to start one'}
            value={activeNote?.text ?? ''}
            disabled={!activeNote}
            onChange={(e) => dispatch({ type: 'UPDATE_NOTE', payload: { id: activeNote?.id, text: e.target.value } })}
        />
        </div>
    );
}

export default NotesPane